import {useState,type FormEvent} from 'react'
import {Link,useNavigate,useSearchParams} from 'react-router-dom'
import {Lookup} from './Lookup'
import {places} from '../../pilot/site'
import {Icon,Plan} from '../../pilot/Kit'
import {api,fields,historyPath,isManager,msg,reporter,section,useAccount,useData,when,type List,type Ticket,type User,type News} from './client'

export function Load({error,retry}:{error?:string;retry:()=>void}){
 return error?<div role="alert">{error} <button onClick={retry}>Retry</button></div>:<p className="empty" role="status">Loading…</p>
}
export function Pager({total,limit,page,go}:{total:number;limit:number;page:number;go:(p:number)=>void}){
 if(total<=limit)return null
 return <div className="between pager"><button disabled={page===1} onClick={()=>go(page-1)}>Previous</button><small>{page} / {Math.ceil(total/limit)}</small><button disabled={page*limit>=total} onClick={()=>go(page+1)}>Next</button></div>
}
function Status({t}:{t:Ticket}){
 return <span className={'status '+(t.status==='Resolved'?'resolved':t.status==='Submitted'||t.status==='Review'?'pending':'')}>{t.status}</span>
}
function Entry({ticket:t}:{ticket:Ticket}){
 const {user}=useAccount()
 return <Link className="ticket" to={historyPath(user.role)+'?ticket='+t.id}>
  <span><small>{t.id} &nbsp; · &nbsp; {t.category} &nbsp; / &nbsp; {t.priority}</small>
   <b>{t.title}</b><p>{t.location}{t.assigneeName?' · '+t.assigneeName:''}</p>
   <small>{when(t.updated)} {t.escalation&&t.status!=='Resolved'&&<strong className="hot"> · Escalation {t.escalation.toLowerCase()}</strong>}</small>
  </span><Status t={t}/><Icon name="go"/></Link>
}
export function NewCase(){
 const {user,meta,refresh}=useAccount(),go=useNavigate(),[params]=useSearchParams()
 const [busy,save]=useState(false),[error,fail]=useState('')
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  const form=e.currentTarget,b=fields(form)
  const file=(form.elements.namedItem('file') as HTMLInputElement).files?.[0]
  save(true);fail('')
  try{
   if(file&&file.size>2097152)throw Error('Choose a file of 2 MB or less.')
   const data=file?await new Promise<string>((accept,reject)=>{
     const reader=new FileReader()
     reader.onload=()=>accept(String(reader.result).split(',')[1])
     reader.onerror=()=>reject(Error('Unable to read attachment.'))
     reader.readAsDataURL(file)
   }):undefined
   const t=await api<Ticket>('complaints',{...b,evidence:file?{name:file.name,data}:undefined})
   refresh();go(historyPath(user.role)+'?ticket='+t.id)
  }catch(e){fail(msg(e))}finally{save(false)}
 }
 return <div className="narrow"><div className="welcome"><div><div className="eyebrow">Facilities · Service desk</div><h1>Report an issue</h1><p>Give the team enough detail to find and fix the problem.</p></div></div>
 <form className="sheet qform" onSubmit={submit}>
  <label>Title<input name="title" maxLength={120} placeholder="What needs attention?" required/></label>
  <div className="pair"><label>Category<select name="category">{meta.categories.map(c=><option key={c}>{c}</option>)}</select></label>
  <label>Priority<select defaultValue="Medium" name="priority">{meta.priorities.map(c=><option key={c}>{c}</option>)}</select></label></div>
  <label>Location<input name="location" defaultValue={params.get('location')||''} placeholder="Block, floor and room" list="sites" required maxLength={120}/><datalist id="sites">{places.map(p=><option key={p.id} value={p.name}/>)}</datalist></label>
  <label>Description<textarea rows={5} name="description" maxLength={3000} required/></label>
  <label>Evidence · optional<input type="file" name="file" accept="image/png,image/jpeg,application/pdf"/><small>One PNG, JPEG or PDF, up to 2 MB</small></label>
  {error&&<p role="alert">{error}</p>}<div className="between"><Link to={historyPath(user.role)}>Cancel</Link><button className="action" disabled={busy}>{busy?'Submitting…':'Submit request'} <Icon name="arrow"/></button></div>
 </form></div>
}
function Detail({id}:{id:string}){
 const {user,refresh}=useAccount(),manager=isManager(user.role)
 const path='complaints/'+encodeURIComponent(id)
 const result=useData<Ticket>(path),staff=useData<User[]>(manager?'staff':'')
 const [note,setNote]=useState(''),[person,select]=useState(''),[error,fail]=useState(''),[busy,save]=useState(false)
 const t=result.value
 if(!t)return <><Link className="textlink" to={historyPath(user.role)}>← All requests</Link><Load {...result}/></>
 const actions=manager?t.status==='Review'?['approve','return']:['assign',...(t.escalation!=='Escalated'?['escalate']:[])]:
   user.role==='staff'?t.status==='Assigned'?['accept']:t.status==='In progress'?['progress','complete']:[]:!t.escalation?['request']:[]
 const names:Record<string,string>={assign:t.assigned?'Reassign':'Assign',approve:'Approve resolution',return:'Return for work',progress:'Add progress note',complete:'Submit for review',accept:'Accept task',request:'Request escalation',escalate:'Escalate'}
 async function update(action:string){
   if(busy||!t)return
   fail('');save(true)
   try{
    await api(path+'/actions',{action,note,staff:person,revision:t.revision})
    setNote('');select('');refresh()
   }catch(e){fail(msg(e));result.retry()}finally{save(false)}
 }
 return <><div className="welcome"><Link className="textlink" to={historyPath(user.role)}>← All requests</Link><Status t={t}/></div>
 <div className="studentGrid">
  <section>
   <div className="eyebrow">{id} · {t.priority} priority</div><h1>{t.title}</h1>
   <p>{t.category} · {t.location}</p><p className="bodycopy">{t.description}</p>
   {t.evidence&&<a className="textlink" download href={'/api/'+path+'/evidence'}>Download {t.evidence.name} <Icon name="go"/></a>}
   <dl className="specs"><dt>Reported by</dt><dd>{t.ownerName}</dd><dt>Assigned to</dt><dd>{t.assigneeName||'Awaiting assignment'}</dd>{t.escalation&&<><dt>Escalation</dt><dd>{t.escalation}</dd></>}</dl>
   {!!actions.length&&t.status!=='Resolved'&&<div className="qform">
    {manager&&t.status!=='Review'&&<label>Technician<select value={person} onChange={e=>select(e.target.value)}><option value="">Select a technician</option>{staff.value?.map(p=><option key={p.id} disabled={t.assigned===p.id} value={p.id}>{p.name} · {p.open} open</option>)}</select></label>}
    <label>Update or resolution notes<textarea disabled={busy} value={note} rows={3} maxLength={1200} onChange={e=>setNote(e.target.value)} placeholder="Required for progress, resolution, return or escalation"/></label>
    <div className="row">{actions.map(a=><button className={a==='escalate'||a==='return'?'secondary':'action'} key={a} disabled={busy||(a==='assign'&&!person)} onClick={()=>update(a)}>{names[a]}</button>)}</div>
   </div>}
   {error&&<p role="alert">{error}</p>}
  </section>
  <section className="campusbox"><h2>Activity</h2><ol className="timeline">{[...t.history].reverse().map((a,i)=><li key={i}><b>{a.name} · {a.action}</b><small>{a.status} · {when(a.time)}</small><p>{a.note}</p></li>)}</ol></section>
 </div></>
}
export function Queue(){
 const {user,meta}=useAccount(),[params]=useSearchParams(),id=params.get('ticket')
 const [q,query]=useState(''),[status,filter]=useState(''),[page,go]=useState(1)
 const result=useData<List<Ticket>>(id?'':'complaints?limit=10&page='+page+'&status='+encodeURIComponent(status)+'&q='+encodeURIComponent(q))
 if(id)return <Detail key={id} id={id}/>
 const list=result.value
 return <><div className="welcome"><h1>{reporter(user.role)?'My complaints':'Work orders'}</h1>{reporter(user.role)&&<NewLink/>}</div>
  <section className="sheet"><div className="row searchrow"><div className="lookup"><Icon name="find"/><input aria-label="Search requests" placeholder="Ticket, issue, category or location" value={q} onChange={e=>{query(e.target.value);go(1)}}/></div>
  <select aria-label="Filter by status" value={status} onChange={e=>{filter(e.target.value);go(1)}}><option value="">All statuses</option>{meta.statuses.map(s=><option key={s}>{s}</option>)}</select></div>
  {!list?<Load {...result}/>:<><small>{list.total} requests</small>{list.items.map(t=><Entry ticket={t} key={t.id}/>)}{!list.total&&<p className="empty">No matching requests.</p>}<Pager {...list} go={go}/></>}
  </section></>
}
function NewLink(){return <Link className="action" to={section(useAccount().user.role)+'/raise-complaint'}><Icon name="plus"/>Report an issue</Link>}
function AdminOverview({stats,staffList}:{stats:{items:Ticket[];total:number;counts:number[]}|undefined;staffList:User[]|undefined}){
 const open=(stats?.counts[0]||0)+(stats?.counts[1]||0)
 const inReview=stats?.counts[3]||0
 const resolved=stats?.counts[2]||0
 const activeStaff=staffList?.length||0
 const statCards=[
  {label:'Open Complaints',value:open,icon:'handyman',bg:'#EFF6FF',color:'#2563eb',trend:open>5?'Needs attention':'On track',warn:open>5},
  {label:'In Review',value:inReview,icon:'rate_review',bg:'#FFFBEB',color:'#d97706',trend:'Awaiting approval',warn:inReview>0},
  {label:'Resolved',value:resolved,icon:'check_circle',bg:'#ECFDF5',color:'#059669',trend:'Total resolved',warn:false},
  {label:'Active Staff',value:activeStaff,icon:'engineering',bg:'#F5F3FF',color:'#7c3aed',trend:'Team members',warn:false},
 ]
 return <>
  <div className="adminGrid">
   {statCards.map(c=>(
    <div className="adminStatCard" key={c.label}>
     <div className="adminStatIcon" style={{background:c.bg,color:c.color}}>
      <span className="material-symbols-outlined" style={{fontSize:'20px'}}>{c.icon}</span>
     </div>
     <div className="adminStatVal">{c.value}</div>
     <div className="adminStatLabel">{c.label}</div>
     <div className={'adminStatTrend'+(c.warn?' warn':'')}>{c.trend}</div>
    </div>
   ))}
  </div>
  <div className="adminActions">
   <span>Quick actions:</span>
   <Link to="/admin/complaints" className="adminActionBtn primary"><Icon name="list"/>All Complaints</Link>
   <Link to="/admin/accounts" className="adminActionBtn secondary"><Icon name="person"/>Manage Accounts</Link>
   <Link to="/announcements" className="adminActionBtn secondary"><Icon name="news"/>Post Announcement</Link>
   <Link to="/directory/faculty" className="adminActionBtn secondary"><Icon name="person"/>Faculty Directory</Link>
  </div>
 </>
}

export function Dashboard(){
 const {user}=useAccount(),r=user.role
 const [tab,filter]=useState('Active')
 const data=useData<{items:Ticket[];total:number;counts:number[]}>('dashboard')
 const staff=useData<User[]>(isManager(r)?'staff':'')
 const news=useData<List<News>>('announcements?limit=3')
 const faculty=useData<User[]>(reporter(r)?'faculty':'')
 const stats=data.value
 const labels=['Queued','In progress','Resolved','In review']
 const filtered=stats?.items.filter(t=>tab==='All'||(tab==='Active'?t.status!=='Resolved':t.status===tab))||[]
 const day=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})
 return <>
  <div className="welcome"><div><div className="eyebrow">{day} · {user.department}</div>
   <h1>{reporter(r)?'Welcome back, '+user.name.split(' ')[0]:r==='staff'?'Your assignments':r==='admin'?'University operations':'Facilities overview'}</h1>
   <p>{reporter(r)?'Track requests and find your way around campus.':r==='staff'?'Accept a task and submit the finished work for review.':'Review the queue and balance work across the team.'}</p></div>
   {reporter(r)?<NewLink/>:<Link className="action" to={historyPath(r)}>Open work orders <Icon name="arrow"/></Link>}
  </div>
  {r==='admin'&&<AdminOverview stats={stats} staffList={staff.value}/>}
  <div className="studentGrid"><section className="queue">
   <div className="between"><h2>{r==='staff'?'My work':'Service requests'}</h2><Link to={historyPath(r)}>View all <Icon name="arrow"/></Link></div>
   {!stats?<Load {...data}/>:<>
    <div className="flow" aria-hidden="true">{stats.counts.map((c,i)=><span key={i} style={{flex:c}}/>)}</div>
    <div className="sequence">{stats.counts.map((c,i)=><span key={i}><i/>{c} {labels[i]}</span>)}<strong>{stats.total} total</strong></div>
    <div className="tabs">{['Active','Review','Resolved','All'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>filter(t)}>{t}</button>)}</div>
    {filtered.slice(0,4).map(t=><Entry key={t.id} ticket={t}/>)}
    {!filtered.length&&<p className="empty">No {tab==='All'?'':tab.toLowerCase()} requests here.</p>}
    {stats.total>4&&<Link className="textlink" to={historyPath(r)}>Search all requests <Icon name="arrow"/></Link>}
   </>}
  </section>
  <section className="campusbox">
   {isManager(r)&&<><h2>Technician workload</h2>{staff.value?.map(s=><div key={s.id} className="worker"><div className="between"><b>{s.name}</b><small>{s.open} open</small></div><progress aria-label={s.name} value={s.open||0} max={Math.max(...staff.value!.map(f=>f.open||0),1)}/></div>)}</>}
   <div className="between"><h2>Campus atlas</h2><Link to="/explore-campus">Find a place <Icon name="go"/></Link></div>
   <Lookup/>
   <Link to="/campus/digital-twin" className="maplink"><Plan selected="T" mini/><span><Icon name="cube"/>Explore in 3D <Icon name="arrow"/></span></Link>
   {['T','D','DC'].map(id=><Link className="shortcut" to={'/campus/digital-twin?place='+id} key={id}><Icon name="pin"/>{places.find(p=>p.id===id)!.name}<Icon name="go"/></Link>)}
  </section>
  <section className="brief"><div className="between"><h2>Announcements</h2><Link to="/announcements">See board <Icon name="arrow"/></Link></div>
    {news.value?.items.map(n=><Link className="news" to={'/announcements?post='+n.id} key={n.id}><small>{n.department||'University'} · {when(n.updated)}</small><b>{n.title}</b></Link>)}
    {news.value?.total===0&&<p className="empty">No announcements yet.</p>}
  </section>
  <section className="office"><h2>{reporter(r)?'Faculty hours':'Quick links'}</h2>
   {faculty.value?.slice(0,3).map(f=><Link to="/directory/faculty" className="person" key={f.id}><span className="avatar">{f.name[0]}</span><span><b>{f.name}</b><small>{f.hours||'By arrangement'}</small></span></Link>)}
   <Link className="shortcut" to={reporter(r)?'/directory/faculty':'/notifications'}>{reporter(r)?'Find faculty':'Notification history'} <Icon name="arrow"/></Link>
   {r==='admin'&&<Link className="shortcut" to="/admin/accounts">Accounts and audit <Icon name="arrow"/></Link>}
   {r==='faculty'&&<Link className="shortcut" to="/faculty/dashboard/compact">Compact view <Icon name="arrow"/></Link>}
  </section>
  </div></>
}
