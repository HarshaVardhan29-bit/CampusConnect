import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import {createHash,randomBytes} from 'node:crypto'
import {id,now,profile,ensure,field,one,audit} from './core.mjs'

const digest=token=>createHash('sha256').update(token).digest('hex')
export async function issueReset(db,user){
  const token=randomBytes(32).toString('hex')
  await db.change('users',{...user,resetDigest:digest(token),resetExpires:Date.now()+900000})
  await audit(db,user,'recovery code issued',user.id)
  return token
}
function password(v){
  ensure(typeof v==='string'&&v.trim().length>=10&&Buffer.byteLength(v)<=72,400,'Use at least 10 characters and at most 72 UTF-8 bytes.')
  return v
}
function email(v){
  const s=field(v,'Email',254).toLowerCase()
  ensure(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s),400,'Use a valid email.')
  return s
}
export function installAuth(api,db,config){
  const cookie={httpOnly:true,secure:config.secure,sameSite:'strict',path:'/'}
  const name=config.secure?'__Host-campus':'campus'
  const audience='campus-connect'
  const failures=new Map()
  const placeholder=bcrypt.hashSync(randomBytes(32).toString('hex'),11)
  function throttle(req,res,next){
    const time=Date.now()
    for(const [k,v] of failures)if(v.until<time)failures.delete(k)
    const count=failures.get(req.ip)||{until:time+60000,n:0}
    failures.set(req.ip,count)
    ensure(++count.n<=30,429,'Too many attempts. Try again in one minute.')
    next()
  }
  async function verify(headers){
    const token=(headers.cookie||'').split(/;\s*/).find(p=>p.startsWith(name+'='))?.slice(name.length+1)
    let claims
    try{claims=jwt.verify(token,config.secret,{algorithms:['HS256'],audience})}
    catch{ensure(false,401,'Please sign in again.')}
    const user=await db.get('users',claims.sub)
    ensure(user&&user.session===claims.version,401,'Session ended. Please sign in.')
    return {user,expires:claims.exp}
  }
  async function login(user,res){
    const token=jwt.sign({version:user.session},config.secret,{algorithm:'HS256',subject:user.id,audience,expiresIn:'8h'})
    await audit(db,user,'sign in',user.id)
    res.cookie(name,token,{...cookie,maxAge:28800000}).json(profile(user))
  }
  api.post('/auth/register',throttle,async(req,res)=>{
    const b=req.body,role=one(b.role,['student','faculty'])
    if(role==='faculty'&&!config.demo)ensure(config.invitation&&b.invite===config.invitation,403,'Faculty access requires an invitation.')
    const department=field(b.department,'Department',60)
    ensure(await db.get('departments',department),400,'Unknown department.')
    const user={id:id(),name:field(b.name,'Name',80),email:email(b.email),role,department,session:0,updated:now()}
    ensure(!(await db.all('users',{email:user.email})).length,409,'Email already registered.')
    user.hash=await bcrypt.hash(password(b.password),11)
    await db.insert('users',user)
    await audit(db,user,'registered',user.id)
    await login(user,res.status(201))
  })
  api.post('/auth/login',throttle,async(req,res)=>{
    const [user]=await db.all('users',{email:email(req.body.email)})
    const p=req.body.password
    field(p,'Password',150)
    const match=await bcrypt.compare(p,user?.hash||placeholder)
    ensure(user&&match&&Buffer.byteLength(p)<=72,401,'Incorrect email or password.')
    await login(user,res)
  })
  api.post('/auth/forgot',throttle,async(req,res)=>{
    const [user]=await db.all('users',{email:email(req.body.email)})
    if(user)await audit(db,user,'recovery requested',user.id)
    res.json({message:'Ask the university administrator for a one-time recovery code. Email delivery is not configured.'})
  })
  api.post('/auth/reset',throttle,async(req,res)=>{
    const [user]=await db.all('users',{resetDigest:digest(field(req.body.code,'Recovery code',128))})
    ensure(user&&user.resetExpires>Date.now(),400,'Invalid or expired code.')
    const hash=await bcrypt.hash(password(req.body.password),11)
    await db.change('users',{...user,hash,session:user.session+1,resetDigest:'',resetExpires:0,updated:now()})
    await audit(db,user,'password reset',user.id)
    config.disconnect(user.id)
    res.clearCookie(name,cookie).json({ok:true})
  })
  api.use(async(req,res,next)=>{req.user=(await verify(req.headers)).user;next()})
  api.get('/auth/me',(req,res)=>res.json(profile(req.user)))
  api.post('/auth/logout',async(req,res)=>{
    const u=req.user
    await db.change('users',{...u,session:u.session+1})
    config.disconnect(u.id)
    await audit(db,u,'sign out',u.id)
    res.clearCookie(name,cookie).json({ok:true})
  })
  api.patch('/profile',async(req,res)=>{
    const updated={...req.user,name:field(req.body.name,'Name',80),updated:now()}
    if(updated.role==='faculty'){
      updated.office=field(req.body.office??'','Office',100,0)
      updated.hours=field(req.body.hours??'','Hours',120,0)
    }
    const user=await db.change('users',updated)
    await audit(db,user,'edited profile',user.id)
    res.json(profile(user))
  })
  return verify
}
