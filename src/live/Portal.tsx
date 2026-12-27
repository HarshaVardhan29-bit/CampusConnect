import {useEffect,useState,lazy,Suspense,type ReactNode,type ComponentProps} from 'react'
import {HashRouter,Link,Routes,Route,Navigate,useLocation,useNavigate} from 'react-router-dom'
import {io} from 'socket.io-client'
import {Icon} from '../../pilot/Kit'
import {Access,Brand,Landing} from './Access'
import {Dashboard,Queue,NewCase,Load} from './Cases'
import {Admin,Announcements,Faculty,Notifications,Profile} from './Community'
import {api,Context,historyPath,home,msg,reporter,section,useData,type User,type Account,type List,type Notice,type Meta} from './client'
import {ComprehensivePortalPage} from '../pages/landing/ComprehensivePortalPage'
import {PWAPrompt} from './PWAPrompt'
import '../../pilot/pilot.css'
import './live.css'
import './premium-landing.css'
import './pwa.css'

const Campus=lazy(()=>import('../../pilot/Campus'))
const Indoor=lazy(()=>import('../pages/campus/IndoorNavigation'))
const Directory=lazy(()=>import('../pages/campus/CampusDirectory'))
const Examples=lazy(()=>import('../App'))
const Loading=()=> <div role="status" className="waiting">Loading CampusConnect…</div>

function Frame({user,meta,setUser,children}:{user:User|null;meta?:Meta;setUser:Account['setUser'];children:ReactNode}){
 const {pathname}=useLocation(),go=useNavigate()
 const [nav,open]=useState(false),[error,fail]=useState('')
 const unread=useData<List<Notice>>(user?'notifications?limit=1':'').value?.unread||0
 useEffect(()=>{
   open(false);window.scrollTo(0,0)
   const close=(e:KeyboardEvent)=>{if(e.key==='Escape')open(false)}
   window.addEventListener('keydown',close);return ()=>window.removeEventListener('keydown',close)
 },[pathname])
 const r=user?.role
 const link=(to:string,icon:ComponentProps<typeof Icon>['name'],label:string)=><Link className="navitem" aria-current={pathname===to?'page':undefined} to={to} onClick={()=>open(false)}><Icon name={icon}/>{label}</Link>
 async function logout(){
   try{await api('auth/logout',{});setUser(null);go('/login',{replace:true})}
   catch(e){fail(msg(e))}
 }
 return <div className={'p4 live '+(nav?'opened':'')}>
  {nav&&<button className="shade" aria-label="Close menu" onClick={()=>open(false)}/>}
  <aside className="side"><Brand/><nav aria-label="Workspace">
   {r?<><small>{r} workspace</small>{link(home[r],'home','Dashboard')}{link(historyPath(r),'list',reporter(r)?'My complaints':'Work orders')}
    {reporter(r)&&link(section(r)+'/raise-complaint','plus','Report an issue')}
    {r==='admin'&&link('/admin/complaints','list','All complaints')}
    {r==='admin'&&link('/admin/accounts','person','Accounts & audit')}
    {link('/announcements','news','Announcements')}{link('/notifications','bell','Notifications'+(unread?' · '+unread:''))}
   </>:link('/','home','University home')}
   <small>Campus</small>{link('/explore-campus','map','Explore campus')}{link('/campus/digital-twin','cube','Digital Twin')}
   {link('/navigation/directory','pin','Indoor simulation')}{link('/directory/faculty','person','Faculty directory')}
  </nav>
  <div className="foot">{user&&r?<><Link to={section(r)+'/profile'} className="miniuser"><span className="avatar">{user.name[0]}</span><span><b>{user.name}</b><small>{user.department} · Profile</small></span></Link><button className="navitem" onClick={logout}><Icon name="signout"/>Sign out</button></>:link('/login','person','Sign in')}</div>
  </aside>
  <div className="work"><header className="mast">
   <button className="tool hamburger" aria-label="Open menu" aria-expanded={nav} onClick={()=>open(true)}><Icon name="menu"/></button>
   <b>Manav Rachna University</b><span className="crumb"> / Faridabad</span>
   <div className="right">{meta&&<span className="demotag">{meta.storage==='mongodb'?'MongoDB':'Local demo'}</span>}
    {r&&user?<><Link className="tool" to="/notifications" aria-label={'Notifications · '+unread}><Icon name="bell"/>{unread>0&&<i/>}</Link>
    <Link to={section(r)+'/profile'} className="avatar" aria-label="Edit profile">{user.name.split(' ').slice(0,2).map(w=>w[0]).join('')}</Link></>:<Link to="/login" className="textlink">Sign in</Link>}
   </div>
  </header>
  <main className="page">{error&&<p role="alert">{error}</p>}
   <Suspense fallback={<Loading/>}>{children}</Suspense>
   <footer className="between"><small>{meta?.storage==='mongodb'?'MongoDB workspace':meta?'Local demonstration · data persists on this server':'Campus reference preview'}</small>
   {user&&meta?.storage==='file-demo'&&<a href={'?examples=1#'+(r==='admin'?'/overview':pathname)}>Original screens · sample data <Icon name="go"/></a>}</footer>
  </main></div>
 </div>
}

function Screens({meta,user,setUser}:{meta:Meta;user:User|null;setUser:Account['setUser']}){
 const {pathname,search}=useLocation(),go=useNavigate()
 const [version,update]=useState(0),[live,setLive]=useState(false)
 const refresh=()=>update(x=>x+1)
 useEffect(()=>{
   if(!user)return
   const socket=io({transports:['websocket','polling']})
   socket.on('connect',()=>{setLive(true);refresh()})
   socket.on('disconnect',reason=>{setLive(false);if(reason==='io server disconnect')setUser(null)})
   socket.on('notification',refresh);socket.on('read',refresh)
   const expire=()=>setUser(null)
   window.addEventListener('session-ended',expire)
   return ()=>{window.removeEventListener('session-ended',expire);socket.disconnect()}
 },[user?.id,setUser])
 useEffect(()=>{
   if(user&&!live){const timer=window.setInterval(refresh,20000);return ()=>window.clearInterval(timer)}
 },[user,live])
 if(pathname==='/')return <Landing user={user}/>
 if(pathname==='/overview')return <ComprehensivePortalPage onNavigateToHome={()=>go('/')} onNavigateToLogin={()=>go('/login')} onNavigateToRegister={()=>go('/register')} onNavigateToStudentDashboard={()=>go(user?home[user.role]:'/login')}/>
 if(['/login','/register','/forgot','/reset'].includes(pathname))return user?<Navigate to={home[user.role]} replace/>:<Access key={pathname} signIn={setUser} meta={meta}/>
 const campus=['/explore-campus','/campus/digital-twin'].includes(pathname)
 if(!user&&!campus)return <Navigate replace to="/login" state={{back:pathname+search}}/>
 const r=user?.role
 const details=user?{user,meta,setUser,version,refresh}:null
 const fallback=<div className="sheet"><h1>Page unavailable</h1><p>This address is missing or outside your role.</p><Link className="textlink" to={r?home[r]:'/'}>Return home</Link></div>
 return <Context.Provider value={details}><Frame user={user} setUser={setUser} meta={meta}>
  {campus?<Campus key={pathname} embedded report={r&&reporter(r)?section(r)+'/raise-complaint':undefined}/>:r&&<Routes>
    <Route path={home[r]} element={<Dashboard/>}/>
    {r==='staff'&&<Route path="/maintenance/dashboard" element={<Dashboard/>}/>}
    {r==='faculty'&&<><Route path="/faculty/dashboard/compact" element={<div className="compactView"><Dashboard/></div>}/><Route path="/faculty/complaints" element={<Queue/>}/></>}
    <Route path={historyPath(r)} element={<Queue/>}/>
    {reporter(r)&&<Route path={section(r)+'/raise-complaint'} element={<NewCase/>}/>}
    <Route path={section(r)+'/profile'} element={<Profile/>}/>
    <Route path="/notifications" element={<Notifications/>}/>
    <Route path="/announcements" element={<Announcements/>}/>
    <Route path="/directory/faculty" element={<Faculty/>}/>
    <Route path="/navigation/directory" element={<Directory/>}/>
    <Route path="/navigation/live" element={<Indoor/>}/>
    <Route path="/navigation/prototype" element={<Indoor simulation/>}/>
    {r==='admin'&&<Route path="/admin/accounts" element={<Admin/>}/>}
    {r==='admin'&&<Route path="/admin/complaints" element={<Queue/>}/>}
    <Route path="*" element={fallback}/>
  </Routes>}
 </Frame></Context.Provider>
}

export default function Portal(){
 const [meta,ready]=useState<Meta>(),[user,setUser]=useState<User|null>(null),[error,fail]=useState(''),[tick,retry]=useState(0)
 useEffect(()=>{
  let ignore=false
  fail('')
  Promise.all([api<Meta>('meta'),api<User>('auth/me').catch(()=>null)]).then(([m,u])=>{
    if(!ignore){setUser(u);ready(m)}
  }).catch(e=>{if(!ignore)fail(msg(e))})
  return ()=>{ignore=true}
 },[tick])
 if(error)return <div className="waiting"><Load error={error} retry={()=>retry(x=>x+1)}/></div>
 if(!meta)return <Loading/>
 if(meta.storage==='file-demo'&&user&&(new URLSearchParams(location.search).has('examples')||['#/tokens','#/components'].includes(location.hash)))return <Suspense fallback={<Loading/>}><a className="sampleExit" href={'./#'+home[user.role]}>Sample screens · Return to workspace</a><Examples/></Suspense>
 return <HashRouter><Screens user={user} meta={meta} setUser={setUser}/><PWAPrompt/></HashRouter>
}
