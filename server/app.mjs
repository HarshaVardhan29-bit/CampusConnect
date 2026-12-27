import express from 'express'
import {createServer} from 'node:http'
import {Server} from 'socket.io'
import {installAuth,issueReset} from './auth.mjs'
import {complaints} from './complaints.mjs'
import {id,now,one,only,audit,ensure,field,page,newest,priorities,categories,statuses,roles,profile,listed} from './core.mjs'

export function createServerApp(config,db){
  const app=express(),server=createServer(app),api=express.Router()
  const allowed=h=>{
    if(!h.origin)return true
    if(config.origin)return h.origin===config.origin
    // Allow same-origin: match protocol (http/https) + host
    const protocol=h['x-forwarded-proto']||'http'
    return h.origin===`${protocol}://${h.host}`
  }
  const io=new Server(server,{serveClient:false,allowRequest:(req,done)=>done(null,allowed(req.headers))})
  app.disable('x-powered-by')
  app.use((req,res,next)=>{
    res.set({'X-Content-Type-Options':'nosniff','X-Frame-Options':'SAMEORIGIN','Referrer-Policy':'same-origin'})
    next()
  })
  app.use('/api',api)
  api.use((req,res,next)=>{
    res.set('Cache-Control','no-store')
    ensure(allowed(req.headers),403,'Origin rejected.')
    if(!['GET','HEAD'].includes(req.method))ensure(req.is('application/json')&&req.get('X-Campus')==='1',415,'Send a CampusConnect JSON request.')
    next()
  },express.json({limit:'3mb'}),(req,res,next)=>{req.body??={};next()})
  api.get('/health',(req,res)=>res.json({storage:db.mode,ok:true}))
  api.get('/meta',async(req,res)=>res.json({storage:db.mode,departments:await db.all('departments'),categories,priorities,statuses,roles}))
  const verify=installAuth(api,db,{...config,disconnect:uid=>io.in(uid).disconnectSockets(true)})
  io.use(async(socket,next)=>{
    try{
      const {user,expires}=await verify(socket.handshake.headers)
      socket.data.uid=user.id;socket.data.expires=expires;next()
    }catch{next(new Error('Sign in required'))}
  })
  io.on('connection',socket=>{
    socket.join(socket.data.uid)
    const timer=setTimeout(()=>socket.disconnect(true),Math.max(0,1000*socket.data.expires-Date.now()))
    socket.on('disconnect',()=>clearTimeout(timer))
  })
  async function notify(ids,text,extra){
    for(const recipient of new Set(ids.filter(Boolean))){
      const notification=await db.insert('notifications',{id:id(),text,recipient,updated:now(),read:false,...extra})
      io.to(recipient).emit('notification',notification)
    }
  }
  complaints(api,db,notify)
  api.get('/notifications',async(req,res)=>{
    const all=(await db.all('notifications',{recipient:req.user.id})).sort(newest)
    res.json({...page(req,all),unread:all.filter(n=>!n.read).length})
  })
  api.patch('/notifications/:id',async(req,res)=>{
    const all=await db.all('notifications',{recipient:req.user.id})
    const selected=all.filter(n=>n.id===req.params.id||req.params.id==='all')
    ensure(selected.length||req.params.id==='all',404,'Notification not found.')
    for(const n of selected)if(!n.read)await db.change('notifications',{...n,read:true})
    io.to(req.user.id).emit('read')
    res.json({ok:true})
  })
  const audience=(a,u)=>(!a.department||u.department===a.department)&&(!a.audience||a.audience===u.role)
  api.get('/announcements',async(req,res)=>{
    const rows=(await db.all('announcements')).filter(a=>audience(a,req.user)||a.authorId===req.user.id)
    res.json(page(req,rows.sort(newest)))
  })
  api.get('/announcements/:id',async(req,res)=>{
    const post=await db.get('announcements',req.params.id)
    ensure(post&&(audience(post,req.user)||post.authorId===req.user.id),404,'Notice unavailable.')
    res.json(post)
  })
  api.post('/announcements',only('admin','supervisor','faculty'),async(req,res)=>{
    const b=req.body,u=req.user
    const department=b.department?field(b.department,'Department',60):''
    if(department)ensure(await db.get('departments',department),400,'Department not found.')
    if(u.role==='faculty')ensure(u.department===department,403,'Faculty can publish to their own department.')
    const a=await db.insert('announcements',{id:id(),author:u.name,authorId:u.id,title:field(b.title,'Title',120),
      body:field(b.body,'Message',3000),priority:one(b.priority,priorities),audience:one(b.audience??'',['',...roles]),department,updated:now()})
    await audit(db,u,'announcement',a.id)
    await notify((await db.all('users')).filter(r=>audience(a,r)).map(r=>r.id),a.priority+' · '+a.title,{announcement:a.id})
    res.status(201).json(a)
  })
  api.get('/users',only('admin'),async(req,res)=>res.json(page(req,(await db.all('users')).map(profile))))
  api.post('/users/:id/recovery',only('admin'),async(req,res)=>{
    const u=await db.get('users',req.params.id)
    ensure(u,404,'Account missing.')
    await audit(db,req.user,'admin recovery',u.id)
    res.json({code:await issueReset(db,u)})
  })
  api.get('/audit',only('admin'),async(req,res)=>res.json(page(req,(await db.all('audit')).sort(newest))))
  api.get('/faculty',async(req,res)=>res.json((await db.all('users',{role:'faculty'})).map(listed)))
  api.get('/staff',only('admin','supervisor'),async(req,res)=>{
    const staff=await db.all('users',{role:'staff'}),tickets=await db.all('complaints')
    res.json(staff.map(u=>({...listed(u),open:tickets.filter(t=>t.assigned===u.id&&t.status!=='Resolved').length})))
  })
  for(const kind of ['departments','buildings','floors','rooms']){
    api.get('/'+kind,async(req,res)=>{
      const q=String(req.query.q||'').toLowerCase()
      const list=(await db.all(kind)).filter(r=>(!req.query.building||r.building===req.query.building)&&
        (!req.query.floor||r.floor===req.query.floor)&&[r.id,r.name,r.place,r.kind].join(' ').toLowerCase().includes(q))
      res.json(page(req,list))
    })
  }
  api.use((req,res)=>res.status(404).json({message:'Unknown API path.'}))
  app.use(express.static('dist',{dotfiles:'deny'}))
  app.use((error,req,res,next)=>{
    if(res.headersSent)return next(error)
    const code=error.public?error.status:error.code===11000?409:error.type==='entity.too.large'?413:error.type==='entity.parse.failed'?400:500
    if(code===500)console.error('Request failed',error.name,error.code)
    res.status(code).json({message:error.public?error.message:code===409?'Duplicate record.':code===413?'Request too large.':code===400?'Invalid JSON.':'Server error. Please retry.'})
  })
  return {server,io,close:async()=>{await new Promise(r=>io.close(r));await db.close()}}
}
