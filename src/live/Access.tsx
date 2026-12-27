import React,{useState,useEffect,type FormEvent} from 'react'
import {Link,useLocation,useNavigate} from 'react-router-dom'
import {Plan,Icon} from '../../pilot/Kit'
import {api,fields,home,msg,type Meta,type User} from './client'

/* ─── Brand ──────────────────────────────────────────────── */
export function Brand(){
 return(
  <Link className="identity" to="/">
   <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
    <path d="M2 10L16 2L30 10L16 18Z" fill="#74ded1"/>
    <path d="M3 17L16 24L29 17M3 23L16 30L29 23" stroke="white" strokeWidth="2.5" fill="none"/>
   </svg>
   CampusConnect
  </Link>
 )
}

/* ─── Premium Nav ────────────────────────────────────────── */
function PremiumNav({user,navOpen,setNavOpen}:{user:User|null;navOpen:boolean;setNavOpen:(v:boolean)=>void}){
 const url=user?home[user.role]:'/login'
 const [svcOpen,setSvcOpen]=useState(false)
 return(
  <nav className="premNav" aria-label="Main navigation">
   <div className="premNavInner">
    <Link to="/" className="premLogo">
     <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M2 10L16 2L30 10L16 18Z" fill="#38bdf8"/>
      <path d="M3 17L16 24L29 17M3 23L16 30L29 23" stroke="white" strokeWidth="2.5" fill="none"/>
     </svg>
     <span className="premLogoText">
      <span className="premLogoMain">CampusConnect</span>
      <span className="premLogoSub">MANAV RACHNA UNIVERSITY</span>
     </span>
    </Link>
    <div className="premLinks">
     <Link to="/" className="premLink premLinkActive">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
      Home
     </Link>
     <Link to="/explore-campus" className="premLink">Explore Campus</Link>
     <div className="premDropWrap" onMouseLeave={()=>setSvcOpen(false)}>
      <button className="premLink premDropBtn" onClick={()=>setSvcOpen(v=>!v)} aria-expanded={svcOpen}>
       Services
       <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </button>
      {svcOpen&&(
       <div className="premDrop">
        <Link to="/campus/digital-twin" className="premDropItem" onClick={()=>setSvcOpen(false)}>
         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10"/></svg>
         3D Digital Twin
        </Link>
        <Link to="/navigation/directory" className="premDropItem" onClick={()=>setSvcOpen(false)}>
         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 0-6 0a3 3 0 1 0 6 0"/></svg>
         Indoor Navigation
        </Link>
        <Link to="/directory/faculty" className="premDropItem" onClick={()=>setSvcOpen(false)}>
         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2M9.5 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8"/></svg>
         Faculty Directory
        </Link>
        <Link to="/overview" className="premDropItem" onClick={()=>setSvcOpen(false)}>
         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4h7v7H3z M14 4h7v4h-7z M3 15h7v5H3z M14 12h7v8h-7z"/></svg>
         Portal Overview
        </Link>
       </div>
      )}
     </div>
     <Link to={user?`/${user.role}/my-complaints`:'/login'} className="premLink">Complaints</Link>
     <Link to="/announcements" className="premLink">Announcements</Link>
     <Link to="/notifications" className="premLink">
      Notifications
      <span className="premNotifBadge">3</span>
     </Link>
    </div>
    <div className="premRight">
     <Link to={url} className="premLoginBtn">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/></svg>
      {user?'Dashboard':'Login'}
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
     </Link>
     <button className="premHamburger" onClick={()=>setNavOpen(!navOpen)} aria-label="Toggle menu" aria-expanded={navOpen}>
      {navOpen
       ?<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
       :<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>}
     </button>
    </div>
   </div>
   {navOpen&&(
    <div className="premMobileMenu">
     <Link to="/" className="premMobileLink" onClick={()=>setNavOpen(false)}>Home</Link>
     <Link to="/explore-campus" className="premMobileLink" onClick={()=>setNavOpen(false)}>Explore Campus</Link>
     <Link to="/campus/digital-twin" className="premMobileLink" onClick={()=>setNavOpen(false)}>3D Digital Twin</Link>
     <Link to="/navigation/directory" className="premMobileLink" onClick={()=>setNavOpen(false)}>Indoor Navigation</Link>
     <Link to="/directory/faculty" className="premMobileLink" onClick={()=>setNavOpen(false)}>Faculty Directory</Link>
     <Link to={user?`/${user.role}/my-complaints`:'/login'} className="premMobileLink" onClick={()=>setNavOpen(false)}>Complaints</Link>
     <Link to="/announcements" className="premMobileLink" onClick={()=>setNavOpen(false)}>Announcements</Link>
     <Link to="/notifications" className="premMobileLink" onClick={()=>setNavOpen(false)}>Notifications</Link>
     <Link to={url} className="premLoginBtn" style={{marginTop:'8px'}} onClick={()=>setNavOpen(false)}>{user?'Dashboard':'Login'}</Link>
    </div>
   )}
  </nav>
 )
}

/* ─── Feature Card ───────────────────────────────────────── */
function FeatureCard({icon,title,desc,to,accentColor}:{icon:React.ReactNode;title:string;desc:string;to:string;accentColor:string}){
 return(
  <Link to={to} className="featCard">
   <div className="featCardIcon" style={{'--accent':accentColor} as React.CSSProperties}>{icon}</div>
   <div className="featCardBody"><h3>{title}</h3><p>{desc}</p></div>
   <span className="featCardArrow">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
   </span>
  </Link>
 )
}

/* ─── Stat ───────────────────────────────────────────────── */
function Stat({value,label,icon}:{value:string;label:string;icon:React.ReactNode}){
 return(
  <div className="landStat">
   <span className="landStatIcon">{icon}</span>
   <strong className="landStatVal">{value}</strong>
   <small className="landStatLabel">{label}</small>
  </div>
 )
}

/* ─── Landing ────────────────────────────────────────────── */
export function Landing({user}:{user:User|null}){
 const url=user?home[user.role]:'/login'
 const [navOpen,setNavOpen]=useState(false)
 const [scrolled,setScrolled]=useState(false)

 useEffect(()=>{
  const onScroll=()=>setScrolled(window.scrollY>40)
  window.addEventListener('scroll',onScroll,{passive:true})
  return ()=>window.removeEventListener('scroll',onScroll)
 },[])

 const featureCards=[
  {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10"/></svg>,title:'3D Campus Digital Twin',desc:'Explore real MRU campus in stunning 3D',to:'/campus/digital-twin',accentColor:'#3b82f6'},
  {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,title:'Smart Complaints',desc:'Raise & track complaints with ease',to:user?`/${user.role}/my-complaints`:'/login',accentColor:'#8b5cf6'},
  {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 17h16l-2-4V9a6 6 0 0 0-12 0v4z M10 21q2 1 4 0"/></svg>,title:'Real-time Updates',desc:'Get instant notifications and announcements',to:'/announcements',accentColor:'#10b981'},
  {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 0-6 0a3 3 0 1 0 6 0"/></svg>,title:'Indoor Navigation',desc:'Find your way across campus',to:'/navigation/directory',accentColor:'#f59e0b'},
  {icon:<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M16 21v-2a5 5 0 0 0-5-5H8a5 5 0 0 0-5 5v2M9.5 3a4 4 0 1 0 0 8a4 4 0 1 0 0-8M17 5q6 4 0 7m1 3q4 1 4 6"/></svg>,title:'Faculty Directory',desc:'Connect with faculty and staff',to:'/directory/faculty',accentColor:'#ec4899'},
 ]

 return(
  <div className="p4 front premLanding">
   <div className="premParticles" aria-hidden="true">
    {[...Array(12)].map((_,i)=><span key={i} className="premParticle" style={{'--i':i} as React.CSSProperties}/>)}
   </div>

   <div className={`premNavWrap${scrolled?' premNavScrolled':''}`}>
    <PremiumNav user={user} navOpen={navOpen} setNavOpen={setNavOpen}/>
   </div>

   {/* HERO */}
   <section className="premHero" aria-label="Hero">
    <div className="premHeroBg" aria-hidden="true"/>
    <div className="premHeroOverlay" aria-hidden="true"/>
    <div className="premHeroContent">
     <div className="premWelcomePill">
      <span className="premPillDot" aria-hidden="true"/>
      Welcome to Manav Rachna University
     </div>
     <h1 className="premH1">
      <span className="premH1White">CampusConnect</span><br/>
      <span className="premH1Gradient">Explore. Connect. <span className="premH1Green">Grow.</span></span>
     </h1>
     <p className="premHeroDesc">
      Your Smart University Platform for a Connected,<br/>
      Collaborative and Digital MRU Experience.
     </p>
     <div className="premHeroCtas">
      <Link to="/explore-campus" className="premCtaPrimary">
       <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
       Explore Campus
       <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
      </Link>
      <Link to="/campus/digital-twin" className="premCtaSecondary">
       <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8"/></svg>
       Watch Campus Tour
      </Link>
     </div>
     <div className="premSocialProof">
      <div className="premProofStat">
       <svg width="15" height="15" viewBox="0 0 24 24" fill="#facc15" stroke="#facc15" strokeWidth="1.5" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
       <strong>4.8</strong><span>Campus Rating</span>
      </div>
      <div className="premProofDivider" aria-hidden="true"/>
      <div className="premProofStat">
       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
       <strong>26+</strong><span>Campus Locations</span>
      </div>
     </div>
    </div>
    <div className="premUniBranding">
     <div className="premUniCard">
      <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#1e3a5f" stroke="#38bdf8" strokeWidth="1.5"/><text x="16" y="21" textAnchor="middle" fill="#38bdf8" fontSize="13" fontWeight="700">ib</text></svg>
      <div className="premUniCardText"><strong>MANAV<br/>RACHNA</strong><small>Vidyantariksha</small></div>
      <div className="premUniCardDivider" aria-hidden="true"/>
      <div className="premUniCardText"><strong>SoEH</strong><small>School of Education<br/>&amp; Humanities</small></div>
     </div>
     <p className="premBuildingSlogan">Building a Smarter<br/><em>Campus Together</em></p>
    </div>
   </section>

   {/* FEATURE CARDS */}
   <section className="premFeatures" aria-label="Platform features">
    <div className="premFeaturesInner">
     {featureCards.map(c=><FeatureCard key={c.title} {...c}/>)}
    </div>
   </section>

   {/* SMARTER CAMPUS */}
   <section className="premSmarterSection">
    <div className="premSmarterLeft">
     <div className="premSmarterAccent" aria-hidden="true"/>
     <h2 className="premSmarterH2">A Smarter Campus.<br/>A Better Tomorrow.</h2>
     <p className="premSmarterDesc">CampusConnect brings together technology, community and innovation to create a seamless university experience.</p>
     <Link to="/overview" className="premLearnMore">
      Learn More
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
     </Link>
    </div>
    <div className="premStatsGrid">
     <Stat value="22+" label="Buildings" icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5L12 3l9 7.5V21H3z M9 21V13h6v8"/></svg>}/>
     <Stat value="10K+" label="Students" icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>}/>
     <Stat value="1K+" label="Faculty" icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>}/>
     <Stat value="4.8/5" label="Satisfaction" icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="#facc15" stroke="#facc15" strokeWidth="1.5" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>}/>
    </div>
   </section>

   {/* EXPERIENCE */}
   <section className="premExperienceSection">
    <div className="premExpLeft">
     <div className="premExpImageWrap">
      <div className="premExpImagePlaceholder" aria-hidden="true">
       <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>
      </div>
      <div className="premExpGlassCard">
       <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-5"/></svg>
       <span>26 campus locations mapped</span>
      </div>
     </div>
    </div>
    <div className="premExpRight">
     <span className="premExpTag">Student Experience</span>
     <h2 className="premExpH2">Everything You Need,<br/>Right at Your Fingertips</h2>
     <p className="premExpDesc">From finding your next class to raising a maintenance request, CampusConnect puts the entire MRU campus in one place. Navigate buildings, track service requests, read announcements and connect with faculty — all from a single platform.</p>
     <div className="premExpFeatureList">
      {([
       ['Real-time campus navigation','Find any block, hall or facility instantly'],
       ['Transparent complaint tracking','Follow every request from open to resolved'],
       ['Live announcements','Stay updated with department and campus notices'],
       ['Faculty connect','Reach out to professors and check office hours'],
      ] as [string,string][]).map(([t,d])=>(
       <div className="premExpFeatureItem" key={t}>
        <span className="premExpCheckmark" aria-hidden="true">
         <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>
        </span>
        <div><strong>{t}</strong><p>{d}</p></div>
       </div>
      ))}
     </div>
     <Link to={url} className="premCtaPrimary" style={{marginTop:'32px',display:'inline-flex'}}>
      Get Started
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
     </Link>
    </div>
   </section>

   {/* EXPLORE CTA */}
   <section className="premExploreCta">
    <div className="premExploreCtaBg" aria-hidden="true"/>
    <div className="premExploreCtaContent">
     <span className="premExploreTag">Campus Map</span>
     <h2>Discover the MRU Campus</h2>
     <p>Explore 26 mapped locations, navigate indoor spaces and discover every corner of Manav Rachna University.</p>
     <div className="premHeroCtas" style={{justifyContent:'center',marginTop:'28px'}}>
      <Link to="/explore-campus" className="premCtaPrimary">
       <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16M15 5v16"/></svg>
       Open Campus Map
      </Link>
      <Link to="/campus/digital-twin" className="premCtaSecondary">
       <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5M12 12v10"/></svg>
       View 3D Twin
      </Link>
     </div>
    </div>
   </section>

   {/* FOOTER */}
   <footer className="premFooter">
    <div className="premFooterTop">
     <div className="premFooterBrand">
      <Link to="/" className="premLogo" style={{marginBottom:'12px'}}>
       <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><path d="M2 10L16 2L30 10L16 18Z" fill="#38bdf8"/><path d="M3 17L16 24L29 17M3 23L16 30L29 23" stroke="white" strokeWidth="2.5" fill="none"/></svg>
       <span className="premLogoText"><span className="premLogoMain">CampusConnect</span><span className="premLogoSub">MANAV RACHNA UNIVERSITY</span></span>
      </Link>
      <p className="premFooterTagline">Your smart university platform for a connected, collaborative and digital MRU experience.</p>
     </div>
     <div className="premFooterLinks">
      <div className="premFooterCol">
       <h4>Platform</h4>
       <Link to="/explore-campus">Explore Campus</Link>
       <Link to="/campus/digital-twin">3D Digital Twin</Link>
       <Link to="/navigation/directory">Indoor Navigation</Link>
       <Link to="/directory/faculty">Faculty Directory</Link>
      </div>
      <div className="premFooterCol">
       <h4>Services</h4>
       <Link to={user?`/${user.role}/my-complaints`:'/login'}>Complaints</Link>
       <Link to="/announcements">Announcements</Link>
       <Link to="/notifications">Notifications</Link>
       <Link to="/overview">Portal Overview</Link>
      </div>
      <div className="premFooterCol">
       <h4>Account</h4>
       <Link to="/login">Sign In</Link>
       <Link to="/register">Create Account</Link>
       <Link to="/forgot">Reset Password</Link>
      </div>
     </div>
    </div>
    <div className="premFooterBottom">
     <span>© {new Date().getFullYear()} CampusConnect · Manav Rachna University, Faridabad</span>
     <span className="premFooterSep" aria-hidden="true">·</span>
     <span>Sector 43, Delhi-Surajkund Road</span>
    </div>
   </footer>
  </div>
 )
}

/* ─── Access ─────────────────────────────────────────────── */
export function Access({meta,signIn}:{meta:Meta;signIn:(u:User)=>void}){
 const {pathname,state}=useLocation(),go=useNavigate()
 const [role,choose]=useState('student'),[error,fail]=useState(''),[busy,start]=useState(false),[info,tell]=useState(''),[reveal,setReveal]=useState(false)
 const register=pathname==='/register',reset=pathname==='/reset',forgot=pathname==='/forgot'
 const title=register?'Create your account':reset?'Choose a new password':forgot?'Recover access':'Sign in'
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const body=fields(e.currentTarget)
  fail('');start(true)
  try{
   if(forgot){tell((await api<{message:string}>('auth/forgot',body)).message);return}
   if(reset){await api('auth/reset',body);go('/login',{state:{message:'Password changed. Sign in with your new password.'}});return}
   const u=await api<User>(register?'auth/register':'auth/login',body)
   signIn(u);go(state?.back||home[u.role],{replace:true})
  }catch(e){fail(msg(e))}finally{start(false)}
 }
 return(
  <div className="p4 access">
   <div className="aurora" aria-hidden="true"><i/><i/><i/></div>
   <div className="accessLeft">
    <Brand/>
    <div className="leftStack">
     <div className="eyebrow pill"><i className="dot"/>Manav Rachna University</div>
     <h1>Faridabad campus</h1>
     <div className="planShell"><Plan selected="T" mini/><span className="chip c2" aria-hidden="true">Live campus atlas</span></div>
     <p className="leftNote">One workspace for campus navigation, faculty reach and service requests that you can follow to the final fix.</p>
    </div>
    <Link to="/explore-campus" className="secondary">Explore campus <Icon name="go"/></Link>
   </div>
   <div className="accessRight">
    <form className="qform authCard rise" onSubmit={submit}>
     <Link to="/" className="textlink">← CampusConnect</Link>
     <div><h1>{title}</h1><p>{meta.storage==='mongodb'?'University workspace':'Local demonstration · sample accounts'}</p></div>
     {state?.message&&<p role="status">{state.message}</p>}
     {register&&<>
      <label>Full name<input name="name" maxLength={80} required/></label>
      <div className="pair">
       <label>Role<select name="role" value={role} onChange={e=>choose(e.target.value)}><option value="student">Student</option><option value="faculty">Faculty</option></select></label>
       <label>Department<select name="department">{meta.departments.map(d=><option value={d.id} key={d.id}>{d.name}</option>)}</select></label>
      </div>
      {role==='faculty'&&meta.storage==='mongodb'&&<label>Faculty invitation<input type="password" name="invite" required/></label>}
     </>}
     {reset?<label>Recovery code<input name="code" autoComplete="one-time-code" required/></label>:<label>Email address<input type="email" name="email" autoComplete="username" required/></label>}
     {!forgot&&(
      <label>Password
       <span className="pwWrap">
        <input type={reveal?'text':'password'} name="password" minLength={10} autoComplete={register||reset?'new-password':'current-password'} required/>
        <button type="button" className="eye" onClick={()=>setReveal(v=>!v)} aria-label={reveal?'Hide password':'Show password'}>{reveal?'Hide':'Show'}</button>
       </span>
       {(register||reset)&&<small>At least 10 characters, up to 72 UTF-8 bytes.</small>}
      </label>
     )}
     {error&&<p role="alert">{error}</p>}
     {info&&<p role="status">{info}</p>}
     <button className="action shine submit" disabled={busy}>{busy?'Working…':forgot?'Request recovery':title}<Icon name="arrow"/></button>
     <div className="authChips">
      <span><Icon name="check"/>Secure session</span>
      <span><Icon name="check"/>Role-based access</span>
      <span><Icon name="check"/>Email recovery</span>
     </div>
     <div className="between">
      <Link to={register||forgot||reset?'/login':'/register'}>{register||forgot||reset?'Back to sign in':'Create account'}</Link>
      {!register&&!reset&&<Link to={forgot?'/reset':'/forgot'}>{forgot?'Enter recovery code':'Forgot password?'}</Link>}
     </div>
    </form>
   </div>
  </div>
 )
}
