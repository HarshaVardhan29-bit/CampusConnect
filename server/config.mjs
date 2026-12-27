import fs from 'node:fs'
import {randomBytes} from 'node:crypto'
// Only load .env in local development — cloud platforms inject env vars directly
if(fs.existsSync('.env') && process.env.NODE_ENV !== 'production') {
  process.loadEnvFile('.env')
}
export function settings(){
  const env=process.env
  const demo=env.CAMPUS_MODE==='demo'
  if(!demo&&env.CAMPUS_MODE!=='mongo')throw Error('Set CAMPUS_MODE=mongo in .env or use npm run demo.')
  if(demo&&env.NODE_ENV==='production')throw Error('Demo storage is disabled in production.')
  if(!demo&&(!env.MONGODB_URI||!env.JWT_SECRET||env.JWT_SECRET.length<32))
    throw Error('Mongo mode requires MONGODB_URI and JWT_SECRET (min 32 chars) as environment variables.')
  const port=Number(env.PORT||4180)
  const host=demo?'127.0.0.1':(env.HOST||'0.0.0.0')
  return {demo,uri:demo?undefined:env.MONGODB_URI,file:demo?'.campus-data/demo.json':undefined,
    secret:demo?randomBytes(48).toString('hex'):env.JWT_SECRET,port,host,
    origin:demo?undefined:env.APP_ORIGIN,
    invitation:demo?undefined:env.FACULTY_INVITE,secure:!demo&&env.NODE_ENV==='production'}
}
