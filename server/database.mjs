import fs from 'node:fs'
import path from 'node:path'
import mongoose from 'mongoose'
import {ensure,roles,priorities,statuses,categories} from './core.mjs'

const required={type:String,required:true}
const unique={type:String,required:true,unique:true}
const role={type:String,enum:roles,required:true}
const indexed={type:String,index:true}
const priority={type:String,enum:priorities,required:true}
const definitions={
  users:{email:{...unique,lowercase:true},hash:required,role,department:indexed,name:required,office:String,hours:String,
    session:{type:Number,default:0},resetDigest:String,resetExpires:Number},
  departments:{name:required},
  complaints:{title:required,description:required,category:{type:String,enum:categories},location:required,priority,
    owner:indexed,ownerName:String,assigned:indexed,assigneeName:String,escalation:String,
    status:{type:String,enum:statuses,index:true},created:required,resolution:String,
    evidence:{name:String,type:{type:String},data:String},
    history:[{_id:false,actor:String,name:String,action:String,time:String,note:String,status:String,assigned:String}]},
  announcements:{title:required,body:required,priority,department:indexed,audience:String,author:String,authorId:String},
  notifications:{recipient:indexed,text:required,ticket:String,announcement:String,read:Boolean},
  buildings:{name:required,info:String,place:String,source:String},
  floors:{building:indexed,level:Number,name:String,source:String},
  rooms:{building:indexed,floor:indexed,number:String,name:required,kind:String,source:String},
  audit:{actor:indexed,role,action:required,target:String}
}
export function schemas(){
  return Object.fromEntries(Object.entries(definitions).map(([name,spec])=>[name,
    new mongoose.Schema({id:unique,updated:required,revision:{type:Number,required:true},...spec},
    {versionKey:false,id:false,strict:'throw',collection:name})]))
}
const projection={_id:0}
function conflict(){ensure(false,409,'Record changed. Reload and try again.')}
export async function connect({uri,file}){
  const shapes=schemas()
  if(uri){
    const conn=await mongoose.createConnection(uri,{serverSelectionTimeoutMS:6000}).asPromise()
    const models=Object.fromEntries(Object.entries(shapes).map(([name,s])=>[name,conn.model(name,s)]))
    await Promise.all(Object.values(models).map(m=>m.init()))
    return {
      mode:'mongodb',
      all:(name,where={})=>models[name].find(where,projection).lean().exec(),
      get:(name,id)=>models[name].findOne({id},projection).lean().exec(),
      async insert(name,row){
        const data={revision:0,...row}
        await models[name].create(data)
        return data
      },
      async change(name,row){
        const result=await models[name].findOneAndReplace({id:row.id,revision:row.revision},
          {...row,revision:row.revision+1},{returnDocument:'after',runValidators:true,projection}).lean().exec()
        return result||conflict()
      },
      close:()=>conn.close()
    }
  }
  // Explicit single-process demo storage. Same validation rules as MongoDB.
  const validators=Object.fromEntries(Object.entries(shapes).map(([n,s])=>[n,mongoose.models['Local_'+n]||mongoose.model('Local_'+n,s)]))
  const initial=Object.fromEntries(Object.keys(shapes).map(k=>[k,[]]))
  let state=file&&fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):initial
  async function save(name,data,create){
    await new validators[name]({...data,revision:data.revision??0}).validate()
    const rows=state[name]
    const i=rows.findIndex(r=>r.id===data.id)
    if(create)ensure(i===-1,409,'Record already exists.')
    else if(i<0||rows[i].revision!==data.revision)conflict()
    if(name==='users')ensure(!rows.some(x=>x.email===data.email&&x.id!==data.id),409,'Email already registered.')
    const next={...data,revision:create?0:data.revision+1}
    const snapshot={...state,[name]:[...rows]}
    snapshot[name][create?rows.length:i]=structuredClone(next)
    if(file){
      fs.mkdirSync(path.dirname(file),{recursive:true})
      fs.writeFileSync(file+'.tmp',JSON.stringify(snapshot),{mode:0o600})
      fs.renameSync(file+'.tmp',file)
    }
    state=snapshot
    return structuredClone(next)
  }
  return {
    mode:file?'file-demo':'test-memory',
    async all(n,where={}){return structuredClone(state[n].filter(r=>Object.entries(where).every(([k,v])=>r[k]===v)))},
    async get(n,id){return structuredClone(state[n].find(r=>r.id===id))},
    async insert(n,r){return save(n,r,true)},
    async change(n,r){return save(n,r,false)},
    async close(){}
  }
}
