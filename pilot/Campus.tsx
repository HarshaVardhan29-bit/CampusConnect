import {useEffect,useRef,useState} from 'react';
import {Link,useLocation,useSearchParams} from 'react-router-dom';
import {demoStore} from '../src/demo/session';
import {buildings,match,roomFields,routeTo,level} from '../src/campus/catalog';
import {Icon,Shell,Plan} from './Kit';
import {places,type Place} from './site';
import {category,searchPlaces,tours,types} from './geometry';
import {createScene,type CampusScene} from './scene';
declare global { interface Window {mrReference:{map:string;air:string}} }
const bookmarks=demoStore<string[]>('mruBookmarks',[]);
const samples=demoStore<string[]>('savedSpaces',[]);
type Mode='Model'|'Plan'|'Aerial'|'Labels';
const modes:Mode[]=['Model','Plan','Aerial','Labels'];
const imageSize={air:[1787,631],map:[1825,723]};
const meanings:Record<string,string>={
 T:'T Block is documented. This particular footprint is an estimate based on the two images. Entrance and floor remain unconfirmed.',
 CT:'MRU lists the basketball and tennis court in front of E and F. Its markings are approximate.',
 DC:'The historical plan associates dental sciences with Q. The complex boundary needs confirmation.',
 K:'MRU documents G–K and K–L bridges. The precise landings and step-free connections need a site check.',
 GR:'MRU places a cricket ground in front of K and L. Exact pitch markings are unknown.',
 H:'An MRU record shows a ramp at H Block. The approach to that ramp has not been surveyed.',
};
function SampleRooms({initial}:{initial:string}){
 const [q,search]=useState(initial),[kind,filter]=useState('All spaces'),saved=samples.use();
 const options=buildings.flatMap(b=>b.rooms.map(r=>({r,b,key:b.code+'/'+r.id})))
 .filter(({r,b,key})=>match(q,[...roomFields(r),b.short,b.name])&&(kind==='All spaces'||(kind==='Saved'?saved.includes(key):kind==='Quiet areas'?b.occupancy<50:r.kind===kind)));
 return <section className="rooms">
  <div className="between"><h2>Sample room directory</h2><Link to="/navigation/directory">All sample floors <Icon name="arrow"/></Link></div>
  <p>Phase B room IDs, occupancy and environmental readings are simulated. These rooms have no confirmed position on the MRU model.</p>
  <div className="lookup"><Icon name="find"/><input type="search" value={q} placeholder="Search sample rooms" aria-label="Search facilities" onChange={e=>search(e.target.value)}/></div>
  <div className="switches">{['All spaces','Lab','Lecture hall','Office','Facility','Quiet areas','Saved'].map(k=><button key={k} aria-pressed={k===kind} onClick={()=>filter(k)}>{k}{k==='Saved'?' ('+saved.length+')':''}</button>)}</div>
  {!options.length&&<p>No matching rooms. <button onClick={()=>{filter('All spaces');search('')}}>Clear filters</button></p>}
  {options.map(({r,b,key})=><div key={key} className="roomline">
    <button aria-pressed={saved.includes(key)} aria-label={'Save '+r.name} onClick={()=>samples.set(s=>s.includes(key)?s.filter(v=>v!==key):[...s,key])}><Icon name="save"/></button>
    <span><b>{r.id} · {r.name}</b><small>{b.short} · {level(r.floor)} · {b.occupancy}% occupied · {b.temperature} · AQI {b.aqi} · {b.sensors} sensors</small></span>
    <Link to={'/navigation/directory?building='+b.code+'&floor='+r.floor}>Show on map</Link>
    <Link to={routeTo(b,r)}>Directions</Link></div>)}
 </section>
}

export default function Campus({embedded=false,report}:{embedded?:boolean;report?:string}={}){
 const {pathname}=useLocation(),[params,setParams]=useSearchParams();
 const twin=pathname==='/campus/digital-twin';
 const [mode,setMode]=useState<Mode>(twin?'Model':'Plan'),[fallback,fail]=useState(false);
 const [query,search]=useState(params.get('q')||''),[kind,filter]=useState('All'),[labels,setLabels]=useState(true);
 const [tour,setTour]=useState(-1),[progress,setProgress]=useState(0),[playing,play]=useState(false);
 const [zoom,scale]=useState(1);
 const saved=bookmarks.use();
 const entry=params.get('place');
 const selected=places.find(p=>p.id===entry)??searchPlaces(params.get('q')||'')[0]??places[0];
 const initial=entry||params.has('q')?selected:places.find(p=>p.id==='T')!;
 const found=searchPlaces(query).filter(p=>kind==='All'||(kind==='Saved'?saved.includes(p.id):category(p.id)===kind));
 const container=useRef<HTMLDivElement>(null),scene=useRef<CampusScene>(),stage=useRef<HTMLDivElement>(null);
 const [rooms,showRooms]=useState(params.has('building')||params.has('sample'));
 const goTo=useRef((_:string)=>{});
 const is3d=mode==='Model'&&!fallback;
 const want=useRef(!!entry);
 const pendingWalk=useRef(-1);
 const visibleMode=fallback&&mode==='Model'?'Plan':mode;
 function choose(id:string,focus=true){
   want.current=focus;
   if(tour>=0){setTour(-1);play(false);scene.current?.lookAt(false)}
   const place=places.find(p=>p.id===id);
   if(!place)return;
   if(initial.id===id&&focus)focusPlace(place);
   setParams({place:id},{replace:true});
 }
 goTo.current=id=>choose(id,false);
 function focusPlace(place:Place){
   if(is3d)scene.current?.lookAt(true);
   else{
     scale(2);
     requestAnimationFrame(()=>{
       const el=stage.current;if(!el)return;
       const key=visibleMode==='Labels'?'map':'air';
       el.scrollLeft=el.scrollWidth*(place[key][0]/imageSize[key][0])-el.clientWidth/2;
       el.scrollTop=el.scrollHeight*(place[key][1]/imageSize[key][1])-el.clientHeight/2;
     });
   }
 }
 useEffect(()=>{
   if(!is3d||!container.current)return;
   try{scene.current=createScene(container.current,id=>goTo.current(id),()=>fail(true))}
   catch{fail(true);container.current.querySelector('canvas')?.remove()}
   return()=>{scene.current?.dispose();scene.current=undefined};
 },[is3d]);
 useEffect(()=>{
   scene.current?.mark(initial);
   if(want.current)focusPlace(initial);
   want.current=false;
   if(is3d&&scene.current&&pendingWalk.current>=0){start(pendingWalk.current,0,true);pendingWalk.current=-1}
 },[is3d,initial]);
 useEffect(()=>{
   if(!playing)return;
   const timer=window.setInterval(()=>{const v=scene.current?.progress()??1;setProgress(v);if(v>=1)play(false)},160);
   return()=>window.clearInterval(timer);
 },[playing]);
 function change(m:Mode){setMode(m);fail(false);scale(1);setTour(-1);play(false);if(tour>=0)scene.current?.lookAt(false)}
 function start(i:number,t:number,run:boolean){
   setTour(i);setProgress(t);play(run);scene.current?.walk(i,t,run);
 }
 const reference=visibleMode==='Aerial'?'air':'map';
 const [w,h]=imageSize[reference],pin=initial[reference];
 const sampleQuery=params.get('building');
 const content=<>
  <div className="welcome compact"><div><div className="eyebrow">Sector 43 · Faridabad</div><h1>Manav Rachna campus</h1></div>
   <div className="switches">{modes.map(m=><button key={m} aria-pressed={visibleMode===m} onClick={()=>change(m)}>{m==='Model'?'3D model':m==='Labels'?'Source map':m}</button>)}</div>
  </div>
  <div className="atlas">
   <section className="canvasbox">
    {fallback&&<div className="warning" role="alert">3D unavailable. The plan and list still work. <button onClick={()=>change('Model')}>Retry 3D</button></div>}
    {is3d?<div className={'viewport '+(!labels?'unlabelled':'')} ref={container}>
     {places.map(p=><button key={p.id} className="marker" hidden data-label={p.id} aria-label={p.name} title={p.name} aria-pressed={initial.id===p.id} onClick={()=>choose(p.id)}>{p.id}</button>)}
    </div>:<div className="picture" ref={stage} tabIndex={0} aria-label="Reference view. Scroll to pan.">
       <div className="scaled" style={{width:zoom*100+'%',minHeight:zoom*100+'%'}}>
       {visibleMode==='Plan'?<Plan selected={initial.id} choose={id=>choose(id,false)}/>:<div className="refpic">
         <img src={window.mrReference[reference]} alt={reference==='air'?'Uploaded campus aerial':'Uploaded campus layout'}/>
         <span className="refpin" style={{left:100*pin[0]/w+'%',top:100*pin[1]/h+'%'}}>{initial.id}</span>
       </div>}
       </div>
     </div>}
    <div className="insetcontrols">
    {tour<0?<><button onClick={()=>focusPlace(initial)} aria-label="Focus"><Icon name="focus"/>Focus</button>
     {is3d&&<><button onClick={()=>scene.current?.lookAt(false,true)}>Top view</button>
     <button aria-label="Rotate view" onClick={()=>scene.current?.rotate(.42)}><Icon name="rotate"/></button>
     <button aria-pressed={labels} onClick={()=>setLabels(!labels)}>Labels</button></>}
     <button aria-label="Zoom in" onClick={()=>is3d?scene.current?.zoom(.78):scale(v=>Math.min(5,v+.5))}><Icon name="plus"/></button>
     <button aria-label="Zoom out" onClick={()=>is3d?scene.current?.zoom(1.25):scale(v=>Math.max(1,v-.5))}><Icon name="minus"/></button>
     <button onClick={()=>{scene.current?.lookAt(false);scale(1);stage.current?.scrollTo(0,0)}}>Reset</button></>:
     <><button onClick={()=>start(tour,progress>=1?0:progress,!playing)}>{playing?'Pause':progress>=1?'Replay':'Play'}</button>
      <input type="range" min="0" max="1" step=".001" aria-label="Walk position" value={progress} onChange={e=>start(tour,Number(e.target.value),false)}/>
      <button onClick={()=>{scene.current?.lookAt(false);setTour(-1);play(false)}}>Exit walk</button></>}
    </div>
    <div className="legend">{tour>=0?'Simulated camera walk · '+tours[tour].title:is3d?'Drag to orbit · Right drag or two fingers to pan · Scroll or pinch to zoom':visibleMode==='Plan'?'Approximate plan · Select a marker or use the list':'Original reference · Marker indicates an approximate location'}</div>
   </section>
   <aside className="inspector">
     <div className="lookup"><Icon name="find"/><input type="search" placeholder="Find a block or landmark" aria-label="Search campus" value={query} onChange={e=>search(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&found[0])choose(found[0].id);if(e.key==='Escape')search('')}}/></div>
     <div className="between"><select aria-label="Filter places" value={kind} onChange={e=>filter(e.target.value)}>{['All',...types,'Saved'].map(t=><option key={t}>{t}</option>)}</select><small>{found.length} places</small></div>
     <div className="results">{found.map(p=><button className="placeline" key={p.id} aria-pressed={p.id===initial.id} onClick={()=>choose(p.id)}><span>{p.id}</span>{p.name}{p.info.startsWith('Check')&&<small>Review</small>}</button>)}
      {!found.length&&<div className="empty">No matching places. <button onClick={()=>{search('');filter('All')}}>Clear filters</button></div>}
     </div>
     <div className="detail" aria-live="polite">
      <div className="between"><span className={'status '+(initial.info==='Documented'?'resolved':initial.info.startsWith('Check')?'pending':'')}>{initial.info==='Documented'?'Identity documented':initial.info==='Mapped'?'Mapped from reference':initial.info}</span>
       <button className="tool" aria-label="Save place" aria-pressed={saved.includes(initial.id)} onClick={()=>bookmarks.set(s=>s.includes(initial.id)?s.filter(id=>id!==initial.id):[...s,initial.id])}><Icon name="save"/></button></div>
      <h2>{initial.name}</h2><p>{initial.place}</p><p>{meanings[initial.id]||'Floor, entrance and access details have not been confirmed.'}</p>
      <div className="row mapActions">
        <Link className="textlink" to={(twin?'/explore-campus':'/campus/digital-twin')+'?place='+encodeURIComponent(initial.id)}>{twin?'View on plan':'Open in 3D'} <Icon name="go"/></Link>
        {report&&<Link className="textlink" to={report+'?location='+encodeURIComponent(initial.name)}>Report here <Icon name="plus"/></Link>}
      </div>
     </div>
   </aside>
   <section className="tourbox">
     <div className="between"><h2>Guided views</h2><button className="textlink" onClick={()=>showRooms(!rooms)}>{rooms?'Hide':'View'} sample rooms <Icon name="arrow"/></button></div>
     <p>Approximate footprints, illustrative heights and façades. Camera paths are for exploration only. Walking access and step-free routes need confirmation.</p>
     <div className="tourlist">{tours.map((t,i)=><button key={t.title} aria-pressed={tour===i} onClick={()=>{
       if(is3d){start(i,0,true);return}
       pendingWalk.current=i;change('Model');
     }}><Icon name="go"/>{t.title}</button>)}</div>
   </section>
  </div>
  {rooms&&<SampleRooms initial={buildings.find(b=>b.code===sampleQuery)?.short??''}/>}
 </>;
 return embedded?content:<Shell title={twin?'Digital Twin':'Explore campus'}>{content}</Shell>
}
