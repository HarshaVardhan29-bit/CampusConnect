import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {io} from 'socket.io-client'
import {once} from 'node:events'
import {connect} from '../server/database.mjs'
import {createServerApp} from '../server/app.mjs'
import {seed} from '../server/seed.mjs'

const mongo=process.argv.includes('--mongo')?await (await import('mongodb-memory-server-core')).MongoMemoryServer.create({instance:{ip:'127.0.0.1'}}):null
const db=await connect({uri:mongo?.getUri()})
console.log('Testing storage',db.mode)
const password=randomBytes(12).toString('hex')
await seed(db,{samples:true,pass:password})
const app=createServerApp({demo:true,secret:randomBytes(48).toString('hex')},db)
app.server.listen(0,'127.0.0.1');await once(app.server,'listening')
const url='http://127.0.0.1:'+app.server.address().port
const cookies={}
let count=0,socket
async function req(who,path,body,status=200,method=body?'POST':'GET'){
 const r=await fetch(url+'/api/'+path,{method,headers:{'content-type':'application/json','x-campus':'1',cookie:cookies[who]||''},body:body?JSON.stringify(body):undefined})
 const payload=r.headers.get('content-type')?.includes('application/json')?await r.json():await r.text()
 assert.equal(r.status,status,who+' '+path+' got '+r.status+' '+payload.message)
 count++
 if(r.headers.has('set-cookie'))cookies[who]=r.headers.get('set-cookie').split(';')[0]
 return payload
}
try{
 await req('guest','complaints',null,401)
 const root=await fetch(url+'/')
 assert.equal(root.status,200)
 const index=await root.text()
 assert(index.includes('/assets/'))
 for(const [,path] of index.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g))assert.equal((await fetch(url+path)).status,200)
 const cross=await fetch(url+'/api/auth/login',{method:'POST',headers:{'X-Campus':'1',origin:'https://invalid.example','Content-Type':'application/json'},body:'{}'})
 assert.equal(cross.status,403)
 await req('x','auth/register',{role:'admin'},400)
 await req('x','auth/login',{email:'student@campus.test',password:'not correct'},401)
 for(const who of ['student','faculty','staff','staff2','admin','supervisor']){
   const u=await req(who,'auth/login',{email:who+'@campus.test',password})
   assert.equal(u.role,who==='staff2'?'staff':who)
   assert(!u.hash)
 }
 const account={role:'student',email:'test@example.org',name:'Tester',department:'LAW',password}
 await req('x','auth/register',account,201)
 await req('x','auth/register',account,409)
 await req('f','auth/register',{...account,role:'faculty',email:'teach@example.org'},201)
 await req('f','profile',{name:'Lecturer',office:'Test office',hours:'Fri'},200,'PATCH')
 assert((await req('student','faculty')).some(f=>f.office==='Test office'))
 await req('student','audit',null,403)
 await req('faculty','users',null,403)
 assert((await req('admin','users')).items.every(u=>!u.hash&&!u.resetDigest))
 assert((await req('student','buildings?limit=100')).items.find(b=>b.id==='T').name.includes('Library'))
 assert((await req('student','floors?building=sim-ENG-B')).total)
 assert((await req('student','rooms?q=B-308')).total)
 console.log('Authentication, profiles, roles and campus directory passed')
 socket=io(url,{transports:['websocket'],extraHeaders:{Cookie:cookies.supervisor},reconnection:false})
 await once(socket,'connect',{signal:AbortSignal.timeout(5000)})
 const arrival=once(socket,'notification',{signal:AbortSignal.timeout(5000)})
 const input={title:'Network issue',description:'No signal',category:'Network & IT',location:'Block D',priority:'High',evidence:{name:'test.pdf',data:Buffer.from('%PDF-test').toString('base64')}}
 await req('staff','complaints',input,403)
 await req('student','complaints',{...input,evidence:{name:'bad',data:'abc'}},400)
 let t=await req('student','complaints',input,201)
 const chain='complaints/'+t.id
 assert.equal((await arrival)[0].ticket,t.id)
 assert.equal(await req('student',chain+'/evidence'),'%PDF-test')
 await req('x',chain+'/evidence',null,404)
 await req('staff',chain,null,404)
 await req('faculty',chain,null,404)
 await req('student',chain+'/actions',{action:'approve',revision:0},403)
 const step=async(who,action,note='',staff='',status=200)=>{
   const r=await req(who,chain+'/actions',{action,note,staff,revision:t.revision},status)
   if(status===200)t=r
 }
 await step('student','request','Time sensitive')
 await step('supervisor','escalate','Safety check')
 await step('supervisor','assign','','demo-staff2')
 await step('staff2','complete','too soon','',409)
 await step('supervisor','assign','','demo-staff')
 await step('staff2','accept','','',404)
 await step('staff','accept')
 await step('staff','progress','Router reset')
 await step('staff','complete','Connection restored')
 await step('supervisor','return','Confirm speed')
 await step('staff','complete','Confirmed')
 await step('supervisor','approve')
 await step('staff','progress','too late','',409)
 assert.equal((await req('student',chain)).status,'Resolved')
 assert.equal(t.history.length,11)
 const stats=await req('supervisor','dashboard')
 assert.equal(stats.counts.reduce((n,v)=>n+v,0),stats.total)
 const hidden=await req('staff2','notifications')
 assert(!hidden.items.find(item=>item.text.includes('Reassigned')&&item.ticket))
 const task=await req('faculty','complaints',{...input,evidence:null},201)
 const collision=await Promise.all(['demo-staff','demo-staff2'].map(staff=>fetch(url+'/api/complaints/'+task.id+'/actions',{method:'POST',headers:{'Content-Type':'application/json','X-Campus':'1',cookie:cookies.supervisor},body:JSON.stringify({revision:0,action:'assign',staff})})))
 assert.deepEqual(collision.map(x=>x.status).sort(),[200,409])
 await req('admin',chain+'/actions',{action:'approve',revision:0},409)
 assert((await req('admin','audit')).items.some(a=>a.target===t.id))
 console.log('Real Socket.IO, evidence access, escalation, reassignment, resolution and audit passed')
 const bulletin={title:'Class',body:'Lab meeting',priority:'High',audience:'student',department:'CSE'}
 await req('student','announcements',bulletin,403)
 await req('faculty','announcements',{...bulletin,department:''},403)
 const a=await req('faculty','announcements',bulletin,201)
 for(const who of ['x','student','staff']){
   assert.equal((await req(who,'announcements')).items.some(b=>b.id===a.id),who==='student')
   assert.equal((await req(who,'notifications')).items.some(n=>n.announcement===a.id),who==='student')
 }
 const n=(await req('student','notifications')).items[0]
 await req('x','notifications/'+n.id,{},404,'PATCH')
 await req('student','notifications/'+n.id,{},200,'PATCH')
 await req('student','notifications/all',{},200,'PATCH')
 assert.equal((await req('student','notifications')).unread,0)
 await req('student','auth/forgot',{email:account.email})
 const user=await req('x','auth/me')
 const {code}=await req('admin','users/'+user.id+'/recovery',{})
 await req('z','auth/reset',{code,password:password+'x'})
 await req('z','auth/reset',{code,password},400)
 await req('x','auth/me',null,401)
 await req('x','auth/login',{email:account.email,password:password+'x'})
 cookies.saved=cookies.student
 await req('student','auth/logout',{})
 await req('saved','auth/me',null,401)
 console.log('Audience filtering, read state, reset and logout passed.',count,'HTTP assertions')
}finally{socket?.disconnect();await app.close();await mongo?.stop()}
