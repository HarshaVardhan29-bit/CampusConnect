import fs from 'node:fs'
import {randomBytes} from 'node:crypto'

// Only load .env file when NOT in production (cloud platforms inject env vars directly)
if(process.env.NODE_ENV !== 'production' && fs.existsSync('.env')) {
  process.loadEnvFile('.env')
}

export function settings(){
  const env = process.env

  // Log key env vars on startup (values masked) to help debug cloud deployments
  console.log('[config] NODE_ENV=' + (env.NODE_ENV||'(not set)'))
  console.log('[config] CAMPUS_MODE=' + (env.CAMPUS_MODE||'(not set)'))
  console.log('[config] MONGODB_URI=' + (env.MONGODB_URI ? 'set ('+env.MONGODB_URI.slice(0,30)+'...)' : '(not set)'))
  console.log('[config] JWT_SECRET=' + (env.JWT_SECRET ? 'set ('+env.JWT_SECRET.length+' chars)' : '(not set)'))
  console.log('[config] PORT=' + (env.PORT||'(not set, will use 4180)'))
  console.log('[config] HOST=' + (env.HOST||'(not set, will use 0.0.0.0)'))

  const demo = env.CAMPUS_MODE === 'demo'

  if(!demo && env.CAMPUS_MODE !== 'mongo')
    throw Error('Set CAMPUS_MODE=mongo in environment variables or use npm run demo.')
  if(demo && env.NODE_ENV === 'production')
    throw Error('Demo storage is disabled in production.')
  if(!demo && (!env.MONGODB_URI || !env.JWT_SECRET || env.JWT_SECRET.length < 32))
    throw Error('Mongo mode requires MONGODB_URI and JWT_SECRET (min 32 chars) in environment variables.')

  const port = Number(env.PORT || 4180)
  const host = demo ? '127.0.0.1' : (env.HOST || '0.0.0.0')

  return {
    demo,
    uri: demo ? undefined : env.MONGODB_URI,
    file: demo ? '.campus-data/demo.json' : undefined,
    secret: demo ? randomBytes(48).toString('hex') : env.JWT_SECRET,
    port, host,
    origin: demo ? undefined : env.APP_ORIGIN,
    invitation: demo ? undefined : env.FACULTY_INVITE,
    secure: !demo && env.NODE_ENV === 'production'
  }
}
