import fs from 'node:fs'
import {randomBytes} from 'node:crypto'
import bcrypt from 'bcrypt'
import {id,now} from './core.mjs'
import {event,transition} from './complaints.mjs'

const catalogue=JSON.parse(fs.readFileSync(new URL('./campus.json',import.meta.url),'utf8'))
export const people=[
  ['student','Harsha Vardhan','CSE'],['faculty','Dr. Aditi Sethi','CSE'],
  ['staff','Nikhil Kumar','OPS'],['staff2','Riya Saini','OPS'],
  ['supervisor','Neha Rao','OPS'],['admin','Arjun Mehta','ADM']
]
export async function seed(db,{samples=false,rotate=false,pass}={}){
  async function insert(table,data){
    if(!await db.get(table,data.id))await db.insert(table,{updated:now(),...data})
  }
  for(const [id,name] of Object.entries({CSE:'Computer Science & Engineering',ECE:'Electronics & Communication',MGT:'Management',LAW:'Law',OPS:'Facilities',ADM:'Administration'}))
    await insert('departments',{id,name})
  for(const b of catalogue.buildings)await insert('buildings',b)
  if(!samples)return
  const source='Indoor simulation'
  for(const b of catalogue.samples){
    const building='sim-'+b.code
    await insert('buildings',{id:building,name:b.name,source})
    for(const r of b.rooms){
      const floor=building+'-'+r.floor
      await insert('floors',{id:floor,building,name:r.floor?'Level '+r.floor:'Ground',level:r.floor,source})
      await insert('rooms',{id:building+'-'+r.id,building,floor,number:r.id,name:r.name,kind:r.kind,source})
    }
  }
  const password=pass||randomBytes(14).toString('base64url')
  const accounts={}
  let changed=false
  for(const [key,name,department] of people){
    const email=key+'@campus.test'
    const [previous]=await db.all('users',{email})
    if(previous&&!previous.id.startsWith('demo-'))throw Error('Demo email already taken. Use a clean demo database.')
    let user=previous
    if(!user||rotate){
      const data={id:'demo-'+key,email,role:key==='staff2'?'staff':key,name,department,...previous,
        hash:await bcrypt.hash(password,11),updated:now(),session:(previous?.session||0)+1,resetDigest:'',resetExpires:0}
      if(!previous&&key==='faculty'){data.office='Simulated office · B-308';data.hours='Monday and Thursday, 14:00–16:00'}
      user=await (previous?db.change('users',data):db.insert('users',data))
      changed=true
    }
    accounts[key]=user
  }
  const {student,staff,faculty,supervisor,admin}=accounts
  const fixtures=[
    [student,'Display flickers during lectures','Block D','Audiovisual','High',1],
    [faculty,'Slow Wi-Fi in the reading area','T Block · Library','Network & IT','Medium',0],
    [student,'Water cooler out of order','Block B','Plumbing','Medium',2],
    [faculty,'Corridor light needs replacement','Block E','Electrical','Medium',3],
    [student,'Repair a loose seat','K Block','Furniture','Low',4]
  ]
  for(const [n,[owner,title,location,category,priority,steps]] of fixtures.entries()){
    const t={id:'CC-DEMO-00'+(n+1),owner:owner.id,ownerName:owner.name,title,description:title+'. Please arrange a facilities check.',location,category,priority,created:now(),history:[],status:'Submitted'}
    event(t,owner,'submitted')
    if(steps>=1)transition(t,supervisor,'assign',{},staff)
    if(steps>=2)transition(t,staff,'accept',{})
    if(steps>=3)transition(t,staff,'complete',{note:'Repaired and tested on site.'})
    if(steps>=4)transition(t,supervisor,'approve',{})
    await insert('complaints',t)
  }
  await insert('announcements',{id:'demo-welcome',author:admin.name,authorId:admin.id,title:'Explore the Faridabad campus',body:'Compare the aerial reference with the 3D view. Indoor rooms and positioning are simulated.',priority:'Medium',department:'',audience:''})
  for(const u of Object.values(accounts))await insert('notifications',{id:'intro-'+u.id,recipient:u.id,text:'Welcome to the campus workspace',read:false,announcement:'demo-welcome'})
  if(changed)return password
}
