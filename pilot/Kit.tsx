import {useEffect,useState,type ReactNode} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {currentRole,profiles,dashboard,usePortalRole,preferences} from '../src/demo/session';
import {messages} from '../src/demo/messages';
import {places} from './site';
import {models,court,lawns,paving,parking,roads,outside,walks,trees,line,shape,tours} from './geometry';

const marks={
 home:'M3 4h7v7H3z M14 4h7v4h-7z M3 15h7v5H3z M14 12h7v8h-7z',
 list:'M5 4h14v16H5z M9 9h6M9 13h6M9 17h4',
 person:'M16 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2M9.5 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8M17 5q6 4 0 7m1 3q4 1 4 6',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16',
 cube:'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 0-6 0a3 3 0 1 0 6 0',
 bell:'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4z M10 21q2 1 4 0',
 news:'M3 10l16-6v15L3 14z M7 16l2 5h3l-2-5M22 10v3',
 find:'M17 10a7 7 0 1 1-14 0a7 7 0 0 1 14 0M15 15l6 6',
 save:'M6 3h12v18l-6-4-6 4z', plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 arrow:'M4 12h16m-6-6 6 6-6 6',go:'M7 17L18 6M8 6h10v10',menu:'M3 6h18M3 12h18M3 18h18',
 close:'M5 5l14 14M5 19L19 5',check:'M4 12l5 5L20 6',rotate:'M4 9a9 9 0 1 1 2 9M4 3v6h6',
 focus:'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M16 12a4 4 0 1 1-8 0a4 4 0 0 1 8 0',
 signout:'M10 4H4v16h6m-1-8h12m-5-5 5 5-5 5',add:'M13 2L4 14h7l-1 8 10-13h-8z',
 info:'M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0M12 11v5M12 7v.2',
};
export function Icon({name}:{name:keyof typeof marks}){
 return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={marks[name]}/></svg>;
}

export function Shell({children,title}:{children:ReactNode;title:string}){
 const role=usePortalRole(), user=profiles.use()[role], {pathname}=useLocation();
 const [nav,toggle]=useState(false),[help,info]=useState(false);
 const navigate=useNavigate();
 const unread=messages.use()[role].filter(m=>!m.read&&!m.archived).length;
 const show=preferences.use()[role];
 useEffect(()=>{currentRole.set(role)},[role]);
 useEffect(()=>{function key(e:KeyboardEvent){if(e.key==='Escape'){toggle(false);info(false)}}
 window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[]);
 const student=role==='student', maintenance=['staff','supervisor'].includes(role);
 const profile='/'+(maintenance?'maintenance':role)+'/profile';
 const item=(to:string,name:keyof typeof marks,label:string)=><Link className="navitem" aria-current={pathname===to?'page':undefined} to={to} onClick={()=>toggle(false)}><Icon name={name}/>{label}</Link>;
 return <div className={'p4 '+(nav?'opened':'')}>
   {nav&&<button className="shade" aria-label="Close navigation" onClick={()=>toggle(false)}/>}
   <aside className="side">
    <Link className="identity" to={dashboard[role]}><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M2 10L16 2L30 10L16 18Z" fill="#74ded1"/><path d="M3 17L16 24L29 17M3 23L16 30L29 23" stroke="white" strokeWidth="2.5" fill="none"/></svg>CampusConnect</Link>
    <nav aria-label="Portal">
    <small>{role} workspace</small>
    {item(dashboard[role],'home','Dashboard')}
    {item(maintenance?'/maintenance/work-orders':'/'+role+'/my-complaints','list',maintenance?'Work orders':'My complaints')}
    {!maintenance&&item('/'+role+'/raise-complaint','plus','Raise complaint')}
    <small>Campus</small>
    {item('/explore-campus','map','Explore campus')}
    {item('/campus/digital-twin','cube','Digital Twin')}
    {!maintenance&&item('/directory/faculty','person','Faculty directory')}
    {item('/announcements','news','Announcements')}
    {item('/notifications','bell','Notifications')}
    </nav>
    <div className="foot">
    <Link to={profile} className="miniuser"><span className="avatar">{user.name.split(' ').map(p=>p[0]).slice(0,2).join('')}</span><span><b>{user.name}</b><small>{student?'Student profile':'My profile'}</small></span></Link>
    <button className="navitem" onClick={()=>navigate('/login')}><Icon name="signout"/>Switch demo role</button></div>
   </aside>
   <div className="work">
    <header className="mast">
      <button className="tool hamburger" aria-expanded={nav} aria-label="Menu" onClick={()=>toggle(!nav)}><Icon name="menu"/></button>
      <span className="crumb">Manav Rachna University <span>/</span></span><b>{title}</b>
      <div className="right"><a className="demotag" href="?verify" title="Run the offline browser tests">Run checks</a>
      <button className="tool" aria-label="Help" onClick={()=>info(!help)}><Icon name="info"/></button>
      <Link className="tool" aria-label={'Notifications '+unread} to="/notifications"><Icon name="bell"/>{show&&unread>0&&<i/>}</Link>
      <Link className="avatar" to={profile} aria-label="Profile">{user.name.split(' ').map(p=>p[0]).slice(0,2).join('')}</Link></div>
      {help&&<section className="tip"><b>About this preview</b><p>Campus outlines follow the supplied images. Dimensions are estimates. Requests and profiles are tab-local samples.</p><Link to="/navigation/directory">Open the sample room directory</Link><a href="?verify">Run offline checks</a><button onClick={()=>info(false)}>Close</button></section>}
    </header>
    <main className="page">{children}</main>
   </div>
 </div>
}

export function Plan({selected,choose,mini=false,route=-1}:{selected:string;choose?:(id:string)=>void;mini?:boolean;route?:number}){
 return <svg className="plan" viewBox={mini?'180 28 1250 555':'-20 -20 1820 680'} role={mini?'img':'group'} aria-label="MRU reference plan">
   <rect x="-30" y="-25" width="1850" height="720" fill="#d5e3d5"/>
   {paving.map((r,i)=><path key={i} d={line(r)+'Z'} fill="#e9e4d7"/>)}
   {parking.map((r,i)=><path key={i} d={line(r)+'Z'} fill="#abbec5"/>)}
   {lawns.map((r,i)=><path key={i} d={line(r)+'Z'} fill="#98c6a6"/>)}
   <path d={line(court)+'Z'} stroke="#c88066" strokeWidth="9" fill="#538daa"/>
   {[outside,...roads,...walks].map((r,i)=><path key={i} d={line(r)} stroke={i<=roads.length?'#fff':'#fcf8ed'} strokeWidth={i===0?32:i<=roads.length?14:5} strokeLinecap="round" strokeLinejoin="round" fill="none"/>)}
   <circle cx="145" cy="195" r="20" stroke="#fff" strokeWidth="9" fill="#7ab096"/>
   {trees.map(({x,z,h,k},i)=><circle key={i} cx={x} cy={z} r={h*.72} fill={['#58977c','#70ac8a','#4c8d78','#7bb794'][k]} opacity=".88"/>)}
   {models.map(({id,outlines,context},i)=>{
    const d=shape(outlines);
    return <g key={i} fillRule="evenodd" onClick={()=>id&&choose?.(id)} style={{cursor:choose&&id?'pointer':'inherit'}}>
      <path d={d} transform="translate(3 7)" fill="#607785" opacity=".4"/>
      <path d={d} fill={selected===id&&id?'#295bcb':context?'#c1cdd3':'#f9fbfc'} stroke={selected===id&&id?'#133895':'#718b9b'} strokeWidth="2.5"/>
    </g>
   })}
   {route>=0&&<path d={line(tours[route].path)} stroke="#244ec4" fill="none" strokeWidth="7" strokeDasharray="12 6"/>}
   {places.filter(p=>!mini||['B','D','K','DC','T','H'].includes(p.id)).map(p=>
      <g key={p.id} transform={'translate('+p.air[0]+' '+p.air[1]+')'} onClick={()=>choose?.(p.id)} style={{cursor:choose?'pointer':'inherit'}}>
       <circle r={mini?32:21} fill={p.id===selected?'#1b4ac6':'#173853'} stroke="#fff" strokeWidth="3"/>
       <text textAnchor="middle" y={mini?10:6} fontSize={mini?30:16} fontWeight="700" fill="white">{p.id}</text>
      </g>)}
 </svg>
}
