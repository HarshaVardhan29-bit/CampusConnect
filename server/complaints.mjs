import {id,now,ensure,field,one,only,manager,audit,newest,page,categories,priorities} from './core.mjs'
function summary({evidence,...t}){
  return {...t,evidence:evidence?.data?{name:evidence.name,type:evidence.type}:undefined}
}
function attachment(file){
  if(!file)return
  const name=field(file.name,'Filename',100)
  const data=field(file.data,'Evidence',2800000)
  ensure(/^[A-Za-z0-9+/]+={0,2}$/.test(data),400,'Invalid evidence encoding.')
  const raw=Buffer.from(data,'base64')
  const type=raw.subarray(0,8).toString('hex')==='89504e470d0a1a0a'?'image/png':
    raw.subarray(0,3).toString('hex')==='ffd8ff'?'image/jpeg':
    raw.subarray(0,5).toString()==='%PDF-'?'application/pdf':null
  ensure(type&&raw.length<=2097152,400,'Attach one PNG, JPEG or PDF up to 2 MB.')
  return {type,name,data}
}
export function event(t,u,action,note=''){
  t.updated=now()
  t.history.push({actor:u.id,name:u.name,action,time:t.updated,note,status:t.status,assigned:t.assigned})
}
export function transition(t,user,action,b,staff){
  ensure(t.status!=='Resolved',409,'Resolved requests are closed.')
  const note=field(b.note??'','Note',1200,['assign','accept','approve'].includes(action)?0:1)
  if(action==='request'){
    ensure(t.owner===user.id,403,'Only the reporter can request escalation.')
    ensure(!t.escalation,409,'Already escalated or requested.')
    t.escalation='Requested'
  }else if(['assign','escalate','approve','return'].includes(action)){
    ensure(manager(user),403,'Requires a supervisor.')
    if(action==='assign'){
      ensure(staff?.role==='staff',400,'Choose a staff member.')
      ensure(t.status!=='Review'&&t.assigned!==staff.id,409,'Review the resolution or choose a different technician.')
      t.status='Assigned';t.assigned=staff.id;t.assigneeName=staff.name
    }else if(action==='escalate'){
      ensure(t.escalation!=='Escalated',409,'Already escalated.')
      t.escalation='Escalated';t.priority='Urgent'
    }else{
      ensure(t.status==='Review',409,'Awaiting a completion report.')
      t.status=action==='approve'?'Resolved':'In progress'
      if(action==='return')t.resolution=''
    }
  }else{
    ensure(user.role==='staff'&&t.assigned===user.id,403,'Only the assigned technician can update this request.')
    one(action,['accept','progress','complete'])
    ensure(t.status===(action==='accept'?'Assigned':'In progress'),409,'Invalid status transition.')
    t.status=action==='complete'?'Review':'In progress'
    if(action==='complete')t.resolution=note
  }
  event(t,user,action,action==='assign'?t.assigneeName+' '+note:note)
}
export function complaints(api,db,notify){
  async function publish(user,t,old){
    const leads=(await db.all('users')).filter(manager).map(u=>u.id)
    const action=t.history.at(-1).action
    await audit(db,user,action,t.id)
    await notify([t.owner,t.assigned,...leads],t.id+' · '+action+' · '+t.status,{ticket:t.id})
    if(old&&old!==t.assigned)await notify([old],t.id+' · Reassigned to another technician',{})
  }
  api.get('/dashboard',async(req,res)=>{
    const u=req.user
    const filter=manager(u)?{}:u.role==='staff'?{assigned:u.id}:{owner:u.id}
    const rows=(await db.all('complaints',filter)).sort(newest)
    const groups=[['Submitted','Assigned'],['In progress'],['Resolved'],['Review']]
    const counts=groups.map(g=>rows.filter(t=>g.includes(t.status)).length)
    const recent=new Set(groups.flat().flatMap(status=>rows.filter(t=>t.status===status).slice(0,4)))
    res.json({counts,total:rows.length,items:[...recent].sort(newest).map(t=>summary({...t,history:[]}))})
  })
  api.get('/complaints',async(req,res)=>{
    const u=req.user
    const filter=manager(u)?{}:u.role==='staff'?{assigned:u.id}:{owner:u.id}
    const q=String(req.query.q||'').toLowerCase()
    const rows=(await db.all('complaints',filter)).filter(t=>
      (!req.query.status||req.query.status===t.status)&&[t.id,t.title,t.location,t.category,t.assigneeName].join(' ').toLowerCase().includes(q))
    res.json(page(req,rows.sort(newest).map(summary)))
  })
  api.post('/complaints',only('student','faculty'),async(req,res)=>{
    const b=req.body,u=req.user
    const t={id:'CC-'+id().slice(0,13).toUpperCase(),owner:u.id,ownerName:u.name,created:now(),
      title:field(b.title,'Title',120),location:field(b.location,'Location',120),
      description:field(b.description,'Description',3000),category:one(b.category,categories),
      priority:one(b.priority,priorities),evidence:attachment(b.evidence),history:[],status:'Submitted'}
    event(t,u,'submitted')
    const saved=await db.insert('complaints',t)
    await publish(u,saved)
    res.status(201).json(summary(saved))
  })
  api.use('/complaints/:id',async(req,res,next)=>{
    const t=await db.get('complaints',req.params.id),u=req.user
    ensure(t&&(manager(u)||t.owner===u.id||t.assigned===u.id),404,'Request not found.')
    req.ticket=t;next()
  })
  api.get('/complaints/:id',(req,res)=>res.json(summary(req.ticket)))
  api.get('/complaints/:id/evidence',(req,res)=>{
    const e=req.ticket.evidence
    ensure(e?.data,404,'No attachment.')
    res.attachment(e.name.replace(/[^a-zA-Z0-9._ -]/g,'_').replace(/\.[^.]*$/,'')+'.'+e.type.split('/')[1])
      .type(e.type).send(Buffer.from(e.data,'base64'))
  })
  api.post('/complaints/:id/actions',async(req,res)=>{
    const t=req.ticket,b=req.body,old=t.assigned
    ensure(t.revision===b.revision,409,'This request has changed. Refresh to continue.')
    const staff=b.action==='assign'?await db.get('users',field(b.staff,'Staff ID',80)):undefined
    transition(t,req.user,b.action,b,staff)
    const saved=await db.change('complaints',t)
    await publish(req.user,saved,old)
    res.json(summary(saved))
  })
}
