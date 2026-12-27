import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import path from 'node:path'
import {createInterface} from 'node:readline'
fs.mkdirSync('.recovery',{recursive:true})
const cwd=fs.mkdtempSync(path.resolve('.recovery/startup-'))
const file=path.join(cwd,'.campus-data/demo.json')
const script=path.resolve('server/start.mjs')
let password=''
for(let i=0;i<2;i++){
 const proc=spawn(process.execPath,[script,'demo'],{cwd,windowsHide:true,env:{...process.env,PORT:'0',NODE_ENV:'test'},stdio:['ignore','pipe','inherit']})
 const exited=once(proc,'exit')
 let checked=false
 try{
  for await(const line of createInterface({input:proc.stdout})){
   if(line.includes('shown once')){assert.equal(i,0);password=line.split(' ').pop()}
   if(!line.startsWith('CampusConnect file-demo'))continue
   const origin=line.split(' ').pop()
   const result=await fetch(origin+'/api/auth/login',{method:'POST',headers:{'content-type':'application/json','x-campus':'1',origin},body:JSON.stringify({email:'student@campus.test',password})})
   assert.equal(result.status,200)
   assert.equal((await result.json()).role,'student')
   checked=true;break
  }
  assert(checked)
 }finally{proc.kill();await exited}
}
assert(password&&!fs.readFileSync(file,'utf8').includes(password))
fs.unlinkSync(file)
fs.rmdirSync(path.dirname(file))
fs.rmdirSync(cwd)
console.log('Demo CLI boot, generated credentials, restart and persistent login passed')
