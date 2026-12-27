// Exercise actual React events with a loopback API. jsdom does not render WebGL or measure layout.
import {JSDOM,VirtualConsole} from 'jsdom'
import {buildSync} from 'esbuild'
import {randomBytes} from 'node:crypto'
import {once} from 'node:events'
import {setTimeout as wait} from 'node:timers/promises'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {connect} from '../server/database.mjs'
import {seed} from '../server/seed.mjs'
import {createServerApp} from '../server/app.mjs'
const code=buildSync({entryPoints:['src/main.tsx'],bundle:true,write:false,jsx:'automatic',format:'iife',loader:{'.css':'empty','.png':'empty'},define:{'import.meta.env.DEV':'false','process.env.NODE_ENV':'"production"'}}).outputFiles[0].text
const password=randomBytes(12).toString('hex')
fs.mkdirSync('.recovery',{recursive:true})
const file='.recovery/ui-'+randomBytes(10).toString('hex')+'.json'
let db=await connect({file})
await seed(db,{samples:true,pass:password})
await db.close()
db=await connect({file})
assert(!fs.readFileSync(file,'utf8').includes(password))
const app=createServerApp({demo:true,secret:randomBytes(48).toString('hex')},db)
app.server.listen(0,'127.0.0.1');await once(app.server,'listening')
const url='http://127.0.0.1:'+app.server.address().port
const tabs=[],errors=[],routes=new Set()
async function tab(role){
 const log=new VirtualConsole()
 log.on('jsdomError',e=>{if(!e.message.includes('getContext'))errors.push(e.message)})
 const dom=new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>',{url:url+'/#/login',runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:log})
 const w=dom.window
 tabs.push(w)
 w.scrollTo=()=>{}
 w.HTMLElement.prototype.scrollTo=()=>{}
 let cookie=''
 w.fetch=async(path,options)=>{
   const response=await fetch(url+path,{...options,headers:{...options.headers,cookie,origin:url}})
   if(response.headers.has('set-cookie')){
     dom.cookieJar.setCookieSync(response.headers.get('set-cookie'),url)
     cookie=dom.cookieJar.getCookieStringSync(url)
   }
   return response
 }
 w.eval(code)
 const find=s=>w.document.querySelector(s)
 async function until(fn,label){
  for(let i=0;i<240;i++){if(fn())return;await wait(25)}
  throw Error(role+' '+w.location.hash+' waiting for '+label+'\n'+w.document.body.textContent.slice(-600)+'\n'+errors.join(' '))
 }
 const has=s=>until(()=>find(s),s)
 const text=s=>until(()=>w.document.body.textContent.includes(s),s)
 const button=s=>[...w.document.querySelectorAll('button')].find(el=>el.textContent.trim()===s&&!el.disabled)
 const click=async s=>{await until(()=>button(s),s);button(s).click();await wait(65)}
 async function fill(s,value){
  await has(s)
  const el=find(s)
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,value)
  el.dispatchEvent(new w.Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}))
  await wait(15)
 }
 async function visit(path,selector){
  w.location.hash='#'+path;await wait(65)
  await has(selector)
  assert(!w.document.body.textContent.includes('Page unavailable'),path)
  routes.add(path.split('?')[0])
 }
 await has('.access')
 if(role){
   await fill('[name=email]',role+'@campus.test');await fill('[name=password]',password)
   await click('Sign in');await has('.queue .flow')
 }
 return {w,visit,has,click,fill,find,text}
}
try{
 const p=await tab('student')
 await p.fill('[aria-label="Campus and room search"]','B-308')
 await p.has('.matches a[href*="ENG-B"]')
 await p.fill('[aria-label="Campus and room search"]','Bhalla')
 await p.has('.matches a[href*="place=T"]')
 for(const [path,s] of Object.entries({'/':'.premLanding','/overview':'h1','/student/dashboard':'.ticket','/student/my-complaints':'.sheet .ticket','/student/profile':'input[name=name]','/notifications':'.inbox','/announcements':'.post','/directory/faculty':'.post','/explore-campus':'.plan','/navigation/directory':'.campus','/navigation/live':'.campus','/navigation/prototype':'.campus','/campus/digital-twin':'.warning'}))await p.visit(path,s)
 await p.text('3D unavailable')
 await p.fill('input[aria-label="Search campus"]','library')
 p.find('.placeline').click();await p.text('Identity documented')
 await p.visit('/student/raise-complaint','textarea')
 await p.fill('[name=title]','DOM service test')
 await p.fill('[name=location]','Block D')
 await p.fill('[name=description]','Water leak')
 await p.click('Submit request');await p.has('.timeline')
 const ticket=p.w.location.hash.split('ticket=')[1]
 assert(ticket)
 await p.fill('textarea','Urgent maintenance')
 await p.click('Request escalation');await p.text('Requested')
 await p.visit('/notifications','.inbox');await p.click('Mark all as read');await p.text('0 unread')
 console.log('Student UI, posting, escalation, reference search, WebGL fallback, indoor and read state passed')
 const lead=await tab('supervisor'),tech=await tab('staff')
 for(const route of ['/maintenance/supervisor','/maintenance/profile','/maintenance/work-orders'])await lead.visit(route,'main h1')
 for(const route of ['/maintenance/dashboard','/maintenance/staff'])await tech.visit(route,'.queue')
 const work='/maintenance/work-orders?ticket='+ticket
 await lead.visit(work,'.timeline')
 await lead.fill('.qform select','demo-staff');await lead.click('Assign');await lead.text('Nikhil Kumar')
 await tech.visit(work,'.timeline')
 await tech.click('Accept task');await tech.text('Add progress note')
 await tech.fill('textarea','Diagnosed');await tech.click('Add progress note');await tech.text('· progress');await tech.text('Diagnosed')
 await tech.fill('textarea','Fixed on site');await tech.click('Submit for review');await tech.text('· complete');await tech.text('Fixed on site')
 await lead.click('Approve resolution');await lead.has('.status.resolved')
 await p.visit('/student/my-complaints?ticket='+ticket,'.status.resolved')
 console.log('Shared record from three sessions and live supervisor review passed')
 const f=await tab('faculty'),admin=await tab('admin')
 for(const route of ['/faculty/dashboard','/faculty/dashboard/compact','/faculty/profile','/faculty/complaints','/faculty/my-complaints','/faculty/raise-complaint'])await f.visit(route,'main h1')
 for(const route of ['/admin/dashboard','/admin/complaints','/admin/profile','/admin/accounts'])await admin.visit(route,'main h1')
 await f.visit('/announcements','.post');await f.click('New announcement')
 await f.fill('[name=title]','Office hour change');await f.fill('[name=body]','Updated for today')
 await f.click('Publish');await f.text('Office hour change')
 await p.visit('/announcements','.post');await p.text('Office hour change')
 await p.click('Sign out');await p.has('.access')
 for(const route of ['/login','/register','/forgot','/reset'])await p.visit(route,'.access')
 p.w.location.hash='#/admin/accounts';await wait(150);assert.equal(p.w.location.hash,'#/login')
 assert.equal(errors.length,0,errors.join('\n'))
 assert.equal((await db.get('complaints',ticket)).status,'Resolved')
 console.log('Role views, announcements, logout and route guard passed.',routes.size,'paths across five roles')
}finally{
 for(const w of tabs)w.close()
 await app.close()
 fs.unlinkSync(file)
}
