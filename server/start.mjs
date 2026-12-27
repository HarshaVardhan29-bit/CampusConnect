import {settings} from './config.mjs'
import {connect} from './database.mjs'
import {seed,people} from './seed.mjs'
import {createServerApp} from './app.mjs'
import {issueReset} from './auth.mjs'
import {id,now,one} from './core.mjs'
import bcrypt from 'bcrypt'
import {randomBytes} from 'node:crypto'

// Surface startup errors clearly — especially important on cloud platforms
process.on('uncaughtException', err => { console.error('STARTUP ERROR:', err.message); process.exit(1) })
process.on('unhandledRejection', err => { console.error('STARTUP ERROR:', err); process.exit(1) })

const [operation,arg,role]=process.argv.slice(2)
if(['demo','demo-seed'].includes(operation))process.env.CAMPUS_MODE='demo'

let config
try {
  config=settings()
} catch(err) {
  console.error('CONFIG ERROR:', err.message)
  console.error('Make sure CAMPUS_MODE, MONGODB_URI and JWT_SECRET are set as environment variables.')
  process.exit(1)
}

if(!['demo','demo-seed','reset','provision','seed-demo-mongo','seed',undefined].includes(operation))throw Error('Unknown operation.')
const db=await connect(config)
const samples=config.demo||operation==='seed-demo-mongo'
if(!config.demo&&samples&&(process.env.ALLOW_DEMO_SEED!=='yes'||process.env.NODE_ENV==='production'))throw Error('Seed only a dedicated non-production database with ALLOW_DEMO_SEED=yes.')
const generated=await seed(db,{samples,rotate:operation==='demo-seed'||operation==='seed-demo-mongo'})
if(generated){
  console.log('Local demonstration accounts',people.map(([key])=>key+'@campus.test').join(', '))
  console.log('Generated demonstration password (shown once)',generated)
}
if(operation==='reset'){
  const [user]=await db.all('users',{email:arg?.toLowerCase()})
  if(!user)throw Error('User missing.')
  console.log('One-time reset code (15 minutes)',await issueReset(db,user))
}else if(operation==='provision'){
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(arg||''))throw Error('An email address is required.')
  one(role,['admin','staff','supervisor'])
  const password=randomBytes(16).toString('base64url')
  await db.insert('users',{id:id(),email:arg.toLowerCase(),role,name:arg.split('@')[0],department:role==='admin'?'ADM':'OPS',hash:await bcrypt.hash(password,12),session:0,updated:now()})
  console.log('Initial password for',arg,password)
}else if(!operation||operation==='demo'){
  const app=createServerApp(config,db)
  app.server.listen(config.port,config.host,()=>{
    const addr=app.server.address()
    console.log('CampusConnect',db.mode,'http://'+config.host+':'+addr.port)
    if(config.host==='0.0.0.0') console.log('Listening on all interfaces, PORT='+addr.port)
  })
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>app.close())
}
if(operation&&operation!=='demo')await db.close()
