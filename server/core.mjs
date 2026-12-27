import {randomUUID} from 'node:crypto'
export const id=()=>randomUUID()
export const now=()=>new Date().toISOString()
export const roles=['student','faculty','staff','supervisor','admin']
export const categories=['Electrical','Network & IT','HVAC & Climate','Audiovisual','Lab Equipment','Plumbing','Furniture','Cleaning','Safety','Other']
export const priorities=['Low','Medium','High','Urgent']
export const statuses=['Submitted','Assigned','In progress','Review','Resolved']
export function ensure(ok,code,message){
  if(!ok)throw Object.assign(new Error(message),{status:code,public:true})
}
export function field(value,label,max=140,min=1){
  ensure(typeof value==='string'&&value.trim().length>=min&&value.trim().length<=max,400,label+' must contain '+min+' to '+max+' characters.')
  return value.trim()
}
export function one(value,options){
  ensure(options.includes(value),400,'Choose one of '+options.join(', ')+'.')
  return value
}
export function page(req,rows){
  const limit=Math.min(100,Math.max(1,parseInt(req.query.limit)||25))
  const page=Math.max(1,parseInt(req.query.page)||1)
  return {items:rows.slice((page-1)*limit,page*limit),page,limit,total:rows.length}
}
export function newest(a,b){return b.updated.localeCompare(a.updated)}
export function audit(db,user,action,target){
  return db.insert('audit',{id:id(),actor:user.id,role:user.role,action,target,updated:now()})
}
export function only(...permitted){
  return (req,res,next)=>{ensure(permitted.includes(req.user.role),403,'This role cannot perform that action.');next()}
}
export const manager=user=>['supervisor','admin'].includes(user.role)
export const profile=({id,role,name,email,department,office,hours})=>({id,role,name,email,department,office,hours})
export const listed=({id,role,name,department,office,hours})=>({id,role,name,department,office,hours})
