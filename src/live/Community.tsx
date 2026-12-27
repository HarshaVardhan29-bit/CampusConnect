import {useState,type FormEvent} from 'react'
import {Link,useSearchParams} from 'react-router-dom'
import {api,fields,historyPath,isManager,msg,useAccount,useData,when,type List,type User,type Notice,type News} from './client'
import {Load,Pager} from './Cases'
import {Icon} from '../../pilot/Kit'

export function Announcements(){
 const {user,meta,refresh}=useAccount()
 const [page,go]=useState(1),[params,change]=useSearchParams()
 const [writing,open]=useState(false),[error,fail]=useState(''),[busy,set]=useState(false)
 const result=useData<List<News>>('announcements?limit=12&page='+page)
 const id=params.get('post')
 const post=useData<News>(id?'announcements/'+encodeURIComponent(id):'')
 const list=result.value
 async function publish(e:FormEvent<HTMLFormElement>){
   e.preventDefault();fail('');set(true)
   try{await api('announcements',fields(e.currentTarget));open(false);refresh();go(1);change({})}
   catch(e){fail(msg(e))}finally{set(false)}
 }
 return <div className="narrow">
  <div className="welcome"><h1>Announcements</h1>{(isManager(user.role)||user.role==='faculty')&&<button className="action" onClick={()=>open(!writing)}>{writing?'Cancel':'New announcement'}</button>}</div>
  {writing&&<form className="sheet qform" onSubmit={publish}>
   <label>Title<input name="title" maxLength={120} required/></label><label>Message<textarea name="body" rows={4} maxLength={3000} required/></label>
   <label>Distribution<select name="department">{isManager(user.role)&&<option value="">University-wide</option>}{meta.departments.filter(d=>isManager(user.role)||d.id===user.department).map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
   <div className="pair"><label>Audience<select name="audience"><option value="">All roles</option>{meta.roles.map(r=><option key={r}>{r}</option>)}</select></label>
   <label>Priority<select name="priority" defaultValue="Medium">{meta.priorities.map(p=><option key={p}>{p}</option>)}</select></label></div>
   {error&&<p role="alert">{error}</p>}<button disabled={busy} className="action">Publish</button>
  </form>}
  {id&&<button className="textlink" onClick={()=>change({})}>← All announcements</button>}
  {!list||id&&!post.value?<Load {...(id?post:result)}/>:<div className="sheet">
   {(id&&post.value?[post.value]:list.items).map(n=><article className="post" key={n.id}>
    <div className="between"><small>{n.department||'University'} · {n.audience||'All roles'}</small><span className={'status '+(['High','Urgent'].includes(n.priority)?'pending':'')}>{n.priority}</span></div>
    <h2>{n.title}</h2><p className="bodycopy">{n.body}</p><small>{n.author} · {when(n.updated)}</small>
   </article>)}{!list.total&&<p>No notices for this audience.</p>}{!id&&<Pager {...list} go={go}/>}</div>}
 </div>
}

export function Notifications(){
 const {user,refresh}=useAccount()
 const [page,go]=useState(1),[error,fail]=useState('')
 const result=useData<List<Notice>>('notifications?limit=15&page='+page)
 const list=result.value
 async function mark(id:string){
   fail('')
   try{await api('notifications/'+id,{},'PATCH');refresh()}catch(e){fail(msg(e))}
 }
 return <div className="narrow"><div className="welcome"><h1>Notifications</h1><button className="secondary" disabled={!list?.unread} onClick={()=>mark('all')}>Mark all as read</button></div>
 {error&&<p role="alert">{error}</p>}
 {!list?<Load {...result}/>:<div className="sheet"><small>{list.unread} unread · {list.total} updates</small>
 {list.items.map(n=><div className="inbox between" key={n.id}>
  <Link to={n.ticket?historyPath(user.role)+'?ticket='+n.ticket:n.announcement?'/announcements?post='+n.announcement:historyPath(user.role)} onClick={()=>{if(!n.read)void mark(n.id)}}><span>{n.text}<small>{when(n.updated)}</small></span></Link>
  {n.read?<small>Read</small>:<button className="textlink" onClick={()=>mark(n.id)}>Mark read</button>}</div>)}
 {!list.total&&<p className="empty">You’re all caught up.</p>}<Pager {...list} go={go}/></div>}</div>
}

export function Profile(){
 const {user,setUser,refresh}=useAccount(),[notice,tell]=useState('')
 async function save(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  try{setUser(await api<User>('profile',fields(e.currentTarget),'PATCH'));tell('Profile saved.');refresh()}
  catch(e){tell(msg(e))}
 }
 return <div className="narrow"><div className="welcome"><h1>My profile</h1></div>
  <form className="sheet qform" onSubmit={save}>
   <div className="eyebrow">{user.role} · {user.department}</div><p>{user.email}</p>
   <label>Name<input name="name" required maxLength={80} defaultValue={user.name}/></label>
   {user.role==='faculty'&&<><label>Office location<input name="office" maxLength={100} defaultValue={user.office}/></label>
   <label>Office hours<input name="hours" maxLength={120} defaultValue={user.hours}/></label></>}
   <div className="between"><button className="action">Save changes</button><span role="status">{notice}</span></div>
  </form></div>
}
export function Faculty(){
 const result=useData<User[]>('faculty')
 const [q,search]=useState('')
 const found=result.value?.filter(p=>[p.name,p.department,p.office].join(' ').toLowerCase().includes(q.toLowerCase()))
 return <div className="narrow"><div className="welcome"><h1>Faculty directory</h1></div><div className="sheet">
 <div className="lookup"><Icon name="find"/><input aria-label="Search faculty" value={q} onChange={e=>search(e.target.value)} placeholder="Name, department or office"/></div>
 {!found?<Load {...result}/>:found.length===0?<p>No faculty found.</p>:found.map(p=><div className="post" key={p.id}><small>{p.department}</small>
  <h2>{p.name}</h2><p>{p.office||'Office pending'} · {p.hours||'Hours by arrangement'}</p>
  {p.office?.startsWith('Simulated office')&&<Link className="textlink" to={'/navigation/directory?q='+encodeURIComponent(p.office.split(' · ').pop()||'')}>Simulate indoor directions <Icon name="go"/></Link>}
 </div>)}</div></div>
}

type Log={id:string;actor:string;role:string;action:string;target:string;updated:string}
export function Admin(){
 const [p,go]=useState(1),[a,log]=useState(1),[code,tell]=useState('')
 const users=useData<List<User>>('users?page='+p+'&limit=10')
 const audit=useData<List<Log>>('audit?page='+a+'&limit=12')
 async function recover(u:User){
   if(!window.confirm('Issue a recovery code for '+u.email+'? Verify their identity before sharing.'))return
   try{tell(u.email+' · valid 15 minutes · '+(await api<{code:string}>('users/'+u.id+'/recovery',{})).code);audit.retry()}catch(e){tell(msg(e))}
 }
 return <><div className="welcome"><h1>Accounts and audit</h1></div><div className="studentGrid">
 <section><h2>Accounts</h2>{code&&<p role="status" className="bodycopy">{code} <button className="textlink" onClick={()=>tell('')}>Hide</button></p>}
 {!users.value?<Load {...users}/>:<>{users.value.items.map(u=><div className="between post" key={u.id}><div><b>{u.name}</b><small>{u.role} · {u.email}</small></div><button className="textlink" onClick={()=>recover(u)}>Recovery code</button></div>)}<Pager {...users.value} go={go}/></>}
 </section><section className="campusbox"><h2>Audit history</h2>
 {!audit.value?<Load {...audit}/>:<>{audit.value.items.map(x=><div key={x.id} className="post"><b>{x.role} · {x.action}</b><small>{x.actor} → {x.target}</small><small>{when(x.updated)}</small></div>)}<Pager {...audit.value} go={log}/></>}
 </section></div></>
}
