// Local integration test. No existing browser profile, account or database is used.
import {chromium} from 'playwright-core'
import {randomBytes} from 'node:crypto'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {seed} from '../server/seed.mjs'
import {connect} from '../server/database.mjs'
import {createServerApp} from '../server/app.mjs'
const db=await connect({})
const password=randomBytes(16).toString('hex')
await seed(db,{samples:true,pass:password})
const app=createServerApp({demo:true,secret:randomBytes(48).toString('hex')},db)
app.server.listen(0,'127.0.0.1')
await once(app.server,'listening')
const url='http://127.0.0.1:'+app.server.address().port+'/'
const errors=[],tested=new Set()
const channel=process.env.BROWSER_CHANNEL||'msedge'
const sizes=[[1440,960],[768,1024],[390,844]]
let browser
const screen=async(p,name)=>{
 if(process.env.CAPTURE){fs.mkdirSync('.recovery/qa',{recursive:true});await p.screenshot({path:'.recovery/qa/'+name+'.png'})}
}
function watch(p){
 p.setDefaultTimeout(16000)
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/api/auth/me'))errors.push(r.status()+' '+r.url())})
}
async function check(p,route){
 await p.waitForTimeout(180)
 const layout=await p.evaluate(()=>({width:document.documentElement.scrollWidth,client:innerWidth,text:document.body.innerText}))
 if(layout.width>layout.client+1)errors.push(route+' overflow '+layout.width+' > '+layout.client)
 if(layout.text.length<35||/Page unavailable|Page not found|This page could not load|API unavailable/.test(layout.text))errors.push(route+' failed '+layout.text.slice(0,100))
 tested.add(route)
}
async function visit(p,route,selector){
 await p.goto(url+'#'+route)
 await p.locator(selector).first().waitFor()
 await check(p,route)
}
async function login(role){
 const p=await browser.newPage({viewport:{width:1440,height:960}})
 await p.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort())
 watch(p)
 await visit(p,'/login','input[name=email]')
 await p.fill('[name=email]',role+'@campus.test')
 await p.fill('[name=password]',password)
 await p.locator('form button.action').click()
 await p.locator('.queue .flow').waitFor()
 return p
}
const click=(p,name)=>p.getByRole('button',{name,exact:true}).first().click()
async function graphics(p,width){
 const canvas=p.locator('.viewport canvas')
 await canvas.waitFor()
 const result=await p.evaluate(async()=>{
   const canvas=document.querySelector('.viewport canvas')
   const gl=canvas.getContext('webgl2')||canvas.getContext('webgl')
   if(!gl||gl.isContextLost())throw Error('No WebGL')
   const next=()=>new Promise(requestAnimationFrame)
   const control=label=>[...document.querySelectorAll('.insetcontrols button')].find(b=>(b.getAttribute('aria-label')||b.textContent.trim())===label)
   const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
   const buf=new Uint8Array(w*h*4)
   let prior
   const changes=[],colors=[]
   for(const label of ['Reset','Focus','Rotate view','Zoom in','Top view','Reset']){
     control(label).click();await next()
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,buf)
     if(gl.getError()!==gl.NO_ERROR)throw Error('Pixel readback failed')
     const pixels=[]
     for(let y=0;y<48;y++)for(let x=0;x<64;x++){
       const i=4*(Math.floor((y+.5)*h/48)*w+Math.floor((x+.5)*w/64))
       pixels.push(buf[i]*65536+buf[i+1]*256+buf[i+2])
     }
     colors.push(new Set(pixels).size)
     if(prior)changes.push(pixels.filter((v,i)=>prior[i]!==v).length)
     prior=pixels
   }
   const times=[]
   const rotate=control('Rotate view')
   let before=await next()
   for(let i=0;i<24;i++){rotate.click();const after=await next();if(i>=4)times.push(after-before);before=after}
   const debug=gl.getExtension('WEBGL_debug_renderer_info')
   return {version:gl.getParameter(gl.VERSION),renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'unavailable',
     size:[w,h],colors,changes,fps:+(20000/times.reduce((a,b)=>a+b,0)).toFixed(1),p95:times.sort((a,b)=>a-b)[18]}
 })
 console.log('Graphics',width,JSON.stringify(result))
 assert(result.colors.every(v=>v>8)&&result.changes.every(v=>v>25),'Blank or unchanged canvas')
 await click(p,'Reset')
 await p.locator('.placeline').filter({hasText:'Block D'}).first().click()
 await p.getByRole('heading',{name:'Block D',exact:true}).waitFor()
 await p.waitForTimeout(400)
 await screen(p,'detail-'+width)
 await click(p,'Top view')
 await p.waitForTimeout(160)
 const rect=await canvas.boundingBox()
 const {x,y,width:w,height:h}=rect
 const span=Math.max(850,1910*h/w)
 // A mapped roof location on D's west wing. Bypass DOM labels with the labels switch.
 await click(p,'Labels')
 const tap=async (u,v)=>p.mouse.click(x+w/2+(u-844)*h/span,y+h/2+(v-307)*h/span)
 await tap(322,349)
 await p.waitForTimeout(250)
 if(!p.url().includes('place=B'))errors.push('Roof pick B '+width+' '+p.url())
 await tap(320,204)
 await p.waitForTimeout(250)
 if(!p.url().includes('place=D'))errors.push('Roof pick D '+width+' '+p.url())
 await click(p,'Labels')
 await click(p,'Reset')
 await p.waitForTimeout(220)
 await screen(p,'twin-'+width)
 await p.locator('.tourlist button').first().click()
 await p.waitForFunction(()=>Number(document.querySelector('[aria-label="Walk position"]')?.value)>0)
 await click(p,'Pause');await click(p,'Exit walk')
 await click(p,'Aerial')
 await p.waitForFunction(()=>document.querySelector('.refpic img')?.naturalWidth===1787)
 await click(p,'Source map')
 await p.waitForFunction(()=>document.querySelector('.refpic img')?.naturalWidth===1825)
}
try{
 browser=await chromium.launch({channel,headless:true,chromiumSandbox:true,args:['--disable-crashpad-for-testing','--disable-crash-reporter','--disable-background-networking']})
 console.log(channel,browser.version())
 const p=await login('student')
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height})
  await visit(p,'/','h1');await screen(p,'landing-'+width)
  await visit(p,'/student/dashboard','.queue .ticket');await screen(p,'dashboard-'+width)
  await visit(p,'/campus/digital-twin','.viewport canvas, .warning')
  await graphics(p,width)
  for(const [route,sel] of Object.entries({'/student/my-complaints':'.ticket','/student/raise-complaint':'textarea','/student/profile':'input[name=name]','/notifications':'.inbox','/announcements':'.post','/directory/faculty':'.post','/explore-campus':'.picture .plan','/navigation/directory':'.campus','/navigation/live':'.campus','/navigation/prototype':'.campus','/overview':'h1'}))await visit(p,route,sel)
  console.log('Student and campus routes',width,errors)
 }
 await p.setViewportSize({width:1440,height:960})
 await visit(p,'/student/raise-complaint','textarea')
 await p.fill('[name=title]','Browser check')
 await p.fill('[name=location]','Block D')
 await p.fill('[name=description]','Projector service')
 await click(p,'Submit request')
 await p.locator('.timeline').waitFor()
 const ticket=p.url().split('ticket=')[1]
 assert(ticket)
 await p.locator('textarea').fill('Exam today')
 await click(p,'Request escalation')
 await p.locator('.specs').getByText('Requested').waitFor()
 const supervisor=await login('supervisor')
 const staff=await login('staff')
 const faculty=await login('faculty')
 const admin=await login('admin')
 for(const [role,tab,routes] of [
  ['supervisor',supervisor,['/maintenance/supervisor','/maintenance/profile','/maintenance/work-orders']],
  ['faculty',faculty,['/faculty/dashboard','/faculty/dashboard/compact','/faculty/profile','/faculty/complaints','/faculty/my-complaints','/faculty/raise-complaint']],
  ['staff',staff,['/maintenance/staff','/maintenance/dashboard']],
  ['admin',admin,['/admin/dashboard','/admin/complaints','/admin/profile','/admin/accounts']]
 ]){
  for(const [width,height] of sizes){
    await tab.setViewportSize({width,height})
    for(const route of routes)await visit(tab,route,'main h1')
    if(width===1440)await screen(tab,role)
  }
 }
 const path='/maintenance/work-orders?ticket='+ticket
 await visit(supervisor,path,'.timeline')
 await supervisor.locator('.qform select').selectOption('demo-staff')
 await click(supervisor,'Assign')
 await supervisor.locator('.specs').getByText('Nikhil Kumar').waitFor()
 await visit(staff,path,'.timeline')
 await click(staff,'Accept task')
 await staff.getByRole('button',{name:'Add progress note'}).waitFor()
 await staff.fill('textarea','Repair completed')
 await click(staff,'Submit for review')
 await staff.locator('.timeline').getByText('Repair completed').waitFor()
 await supervisor.reload()
 await click(supervisor,'Approve resolution')
 await supervisor.locator('.status.resolved').waitFor()
 await p.reload()
 await p.locator('.status.resolved').waitFor()
 await click(p,'Sign out')
 await p.waitForURL('**/#/login')
 for(const [width,height] of sizes){
  await p.setViewportSize({width,height})
  for(const route of ['/login','/register','/forgot','/reset'])await visit(p,route,'.access')
 }
 console.log('UI ticket flow and logout passed.',tested.size,'route variations',errors)
 assert.equal(errors.length,0)
}finally{await browser?.close();await app.close()}
