import {useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {Modal} from '../src/components/common/Modal';
import {createTicket,stats,useHistoryTickets} from '../src/demo/tickets';
import {profiles} from '../src/demo/session';
import {mockAnnouncements} from '../src/mock/faculty';
import {useFaculty} from '../src/campus/faculty';
import {Icon,Shell,Plan} from './Kit';
import {places} from './site';
import {searchPlaces} from './geometry';

export function StudentDashboardPage(){
 const go=useNavigate(),user=profiles.use().student;
 const tickets=useHistoryTickets('student'),counts=stats(tickets);
 const [tab,filter]=useState('Open'),[page,setPage]=useState(0);
 const [form,open]=useState(false),[error,setError]=useState(''),[query,search]=useState('');
 const list=tickets.filter(t=>tab==='All'||(tab==='Open'?t.status!=='Resolved':t.status==='Resolved'));
 const people=useFaculty().filter(p=>p.isAvailableToday);
 const hits=query.trim()?searchPlaces(query):[];
 const date=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
 const openTwin=(id:string)=>go('/campus/digital-twin?place='+encodeURIComponent(id));
 return <Shell title="Student dashboard">
  <div className="welcome">
    <div><div className="eyebrow">{date}</div><h1>Welcome back, {user.name.trim().split(' ')[0]}</h1><p>{user.subtitle}</p></div>
    <button type="button" className="action" onClick={()=>{setError('');open(true)}}><Icon name="plus"/>Report an issue</button>
  </div>
  <div className="studentGrid">
   <section className="queue">
    <div className="between"><h2>Service requests</h2><Link to="/student/my-complaints">My complaints <Icon name="arrow"/></Link></div>
    <div className="flow"><span style={{flex:counts.pending}}/><span style={{flex:counts.active}}/><span style={{flex:counts.resolved}}/><span style={{flex:counts.total-counts.pending-counts.active-counts.resolved}}/></div>
    <div className="sequence"><span><i/>{counts.pending} pending</span><span><i/>{counts.active} in progress</span><span><i/>{counts.resolved} resolved</span><strong>{counts.total} total</strong></div>
    <div className="tabs">{['Open','Resolved','All'].map(label=><button key={label} aria-pressed={tab===label} onClick={()=>{filter(label);setPage(0)}}>{label}{label==='Open'?' ('+counts.open+')':''}</button>)}</div>
    {!list.length&&<div className="empty">No {tab.toLowerCase()} requests. <button onClick={()=>filter('All')}>See all</button></div>}
    {list.slice(page*4,page*4+4).map(t=><Link key={t.ticketId} className="ticket" to={'/student/my-complaints?ticket='+encodeURIComponent(t.ticketId)}>
     <span><small>{t.ticketId} · {t.category}</small><b>{t.title}</b><p>{t.location}</p>
     <small>{t.filedAt} {t.assignedTechnician?' · '+t.assignedTechnician.name:''}</small></span>
     <span className={'status '+(t.status==='Resolved'?'resolved':t.status==='Pending Triage'?'pending':'')}>{t.status}</span><Icon name="go"/>
    </Link>)}
    {list.length>4&&<div className="between pager"><button disabled={!page} onClick={()=>setPage(page-1)}>Previous</button><small>Page {page+1} of {Math.ceil(list.length/4)}</small><button disabled={(page+1)*4>=list.length} onClick={()=>setPage(page+1)}>Next</button></div>}
    <Link className="textlink" to="/student/raise-complaint"><Icon name="plus"/>Detailed report with attachments</Link>
   </section>
   <section className="campusbox">
    <div className="between"><h2>Explore campus</h2><Link to="/explore-campus">Open map <Icon name="go"/></Link></div>
    <div className="lookup"><Icon name="find"/><input aria-label="Find campus places" value={query} onChange={e=>search(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')go('/explore-campus?q='+encodeURIComponent(query));if(e.key==='Escape')search('')}} placeholder="Search blocks or facilities"/>
    {query.trim()&&<div className="matches">{hits.slice(0,5).map(p=><button key={p.id} onClick={()=>openTwin(p.id)}>{p.name}</button>)}{!hits.length&&<Link to={'/navigation/directory?q='+encodeURIComponent(query)}>Search the sample room directory</Link>}</div>}</div>
    <Link to="/campus/digital-twin" className="maplink"><Plan selected="T" mini/><span><Icon name="cube"/>Enter 3D campus <Icon name="arrow"/></span></Link>
    <div className="between subline"><b>Places to explore</b><small>Faridabad</small></div>
    {['T','D','DC'].map(id=><button key={id} onClick={()=>openTwin(id)} className="shortcut"><Icon name="pin"/>{places.find(p=>p.id===id)!.name}<Icon name="go"/></button>)}
    <div className="sampleline">Campus sample · 24°C &nbsp; · &nbsp; AQI 38 &nbsp; · &nbsp; 3,200 nodes</div>
   </section>
   <section className="brief"><div className="between"><h2>Announcements</h2><Link to="/announcements">View all <Icon name="arrow"/></Link></div>
    {mockAnnouncements.map(item=><Link key={item.id} to="/announcements" className="news"><small>{item.category} · {item.publishedAt}</small><b>{item.title}</b></Link>)}</section>
   <section className="office"><div className="between"><h2>Office hours</h2><Link to="/directory/faculty">Find faculty <Icon name="arrow"/></Link></div>
    {people.map(p=><Link key={p.id} className="person" to={'/directory/faculty?person='+p.id}><span className="avatar">{p.initials}</span><span><b>{p.name}</b><small>{p.consultationHours}</small></span></Link>)}
    {!people.length&&<p>No drop-in hours are listed today.</p>}</section>
  </div>
  <Modal isOpen={form} onClose={()=>open(false)} title="Report an issue" subtitle="Student request · demo data only">
   <form className="qform" onSubmit={e=>{
     e.preventDefault();const data=new FormData(e.currentTarget);
     const description=String(data.get('description')||'').trim();
     const ticket=createTicket('student',{title:description.slice(0,90),description,location:String(data.get('location')||'').trim(),category:String(data.get('category')),priority:data.get('priority')==='High'?'High':'Medium'});
     if(!ticket){setError('Add a location and a description.');return}
     open(false);go('/student/my-complaints?ticket='+encodeURIComponent(ticket));
   }}>
    <label>Category<select name="category">{['HVAC & Climate','Network & IT','Audiovisual','Lab Equipment','Electrical','Other'].map(c=><option key={c}>{c}</option>)}</select></label>
    <label>Location<input name="location" list="landmarks" placeholder="Building and room" required/><datalist id="landmarks">{places.map(p=><option value={p.name} key={p.id}/>)}</datalist></label>
    <label>Description<textarea name="description" rows={3} required/></label>
    <label>Priority<select name="priority"><option>Medium</option><option>High</option></select></label>
    {error&&<p role="alert">{error}</p>}<div className="between"><button type="button" onClick={()=>open(false)}>Cancel</button><button className="action">Submit ticket</button></div>
   </form>
  </Modal>
 </Shell>
}
