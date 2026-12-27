// Run after a successful production build. Package the application plus its server-only runtime tree.
import fs from 'node:fs'
import path from 'node:path'
import {crc32,deflateRawSync,inflateRawSync} from 'node:zlib'
const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8')).packages
const needed=new Set()
function collect(name,parent=''){
 let pkg=parent
 while(!lock[(pkg?pkg+'/':'')+'node_modules/'+name]){
   if(!pkg)throw Error('Missing '+name)
   pkg=pkg.split('/node_modules/').slice(0,-1).join('/node_modules/')
 }
 const key=(pkg?pkg+'/':'')+'node_modules/'+name
 if(needed.has(key))return
 needed.add(key)
 for(const dep of Object.keys(lock[key].dependencies||{}))collect(dep,key)
}
for(const name of ['express','socket.io','socket.io-client','bcrypt','jsonwebtoken','mongoose'])collect(name)
const entries=new Map()
function file(p,name=p){
 if(!fs.statSync(p).isFile()||entries.has(name))throw Error(p)
 entries.set(name,p)
}
function tree(dir){
 for(const item of fs.readdirSync(dir,{withFileTypes:true})){
  if(item.name==='node_modules'||item.name==='.git'||item.name==='.env'||item.name==='.npmrc')continue
  const f=dir+'/'+item.name
  if(item.isDirectory())tree(f)
  else if(item.isFile())file(f)
 }
}
for(const dir of ['src','dist','pilot','server','tests','docs'])tree(dir)
for(const name of ['.env.example','.gitignore','README.md','index.html','package-lock.json','package.json','tsconfig.json','vite.config.ts','postcss.config.js','tailwind.config.js','Start-CampusConnect.cmd'])file(name)
const review='.recovery/CampusConnect-MRU-Design-Review.html'
if(fs.existsSync(review))file(review,'CampusConnect-MRU-Design-Review.html')
else if(fs.existsSync('CampusConnect-MRU-Design-Review.html'))file('CampusConnect-MRU-Design-Review.html')
for(const dir of needed)tree(dir)
if(!entries.has('dist/index.html'))throw Error('Build first')
console.log('Production dependencies',needed.size,'files',entries.size)
if(process.argv.includes('--check'))process.exit(0)
fs.mkdirSync('.recovery',{recursive:true})
const out='.recovery/CampusConnect-Final.zip'
if(fs.existsSync(out))throw Error('Output already exists. Archive it first.')
const chunks=[],central=[]
let offset=0,length=0
const uint16=n=>{const b=Buffer.alloc(2);b.writeUInt16LE(n);return b}
const uint32=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b}
for(const [name,p] of entries){
 if(path.isAbsolute(name)||name.includes('..')||name.includes('\\'))throw Error(name)
 const data=fs.readFileSync(p),label=Buffer.from(name)
 const zipped=deflateRawSync(data,{level:6})
 const common=Buffer.concat([uint16(20),uint16(2048),uint16(8),uint16(0),uint16((46<<9)+(12<<5)+24),uint32(crc32(data)),
   uint32(zipped.length),uint32(data.length),uint16(label.length),uint16(0)])
 const head=Buffer.concat([uint32(0x04034b50),common,label])
 const cd=Buffer.concat([uint32(0x02014b50),uint16(20),common,Buffer.alloc(10),uint32(offset),label])
 chunks.push(head,zipped);central.push(cd);length+=cd.length;offset+=head.length+zipped.length
 if(!inflateRawSync(zipped).equals(data))throw Error(name)
}
const foot=Buffer.concat([uint32(0x06054b50),Buffer.alloc(4),uint16(entries.size),uint16(entries.size),uint32(length),uint32(offset),uint16(0)])
const archive=Buffer.concat([...chunks,...central,foot])
fs.writeFileSync(out,archive,{flag:'wx'})
if(!fs.readFileSync(out).equals(archive))throw Error('Readback failed')
console.log('Verified',archive.length,'bytes')
