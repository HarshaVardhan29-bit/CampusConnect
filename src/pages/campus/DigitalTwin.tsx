import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { buildings, byCode, level, routeTo } from '../../campus/catalog';
import { createScene, type CampusScene } from '../../campus/scene';
import CampusMap from './CampusMap';
import { Icon, Workspace } from './Workspace';

export default function DigitalTwin() {
  const [params, setParams] = useSearchParams();
  const b=byCode(params.get('building'));
  const n = Number(params.get('floor'));
  const floor = Number.isInteger(n) && n>=0 && n<b.floors ? n : 0;
  const [fallback, setFallback]=useState(false);
  const host=useRef<HTMLDivElement>(null);
  const scene=useRef<CampusScene>();
  const choose=useRef((code:string)=>setParams({building:code}));
  choose.current=code=>setParams({building:code});
  useEffect(()=>{
    if (!host.current || fallback) return;
    try {
      scene.current=createScene(host.current, code=>choose.current(code), ()=>setFallback(true));
    } catch { setFallback(true); }
    return ()=>{scene.current?.dispose(); scene.current=undefined;};
  },[fallback]);
  useEffect(()=>{scene.current?.mark(b,floor);},[b,floor,fallback]);
  return <Workspace title="3D campus twin" header="Digital twin" intro="Explore a schematic model of six campus buildings. Select a building, inspect a floor and plan your walk."
    actions={<Link className="minor" to={'/navigation/directory?building='+b.code}><Icon>map</Icon>2D map</Link>}>
    <div className="split">
      <div className="stack">
        {fallback ? <>
          <div role="alert" className="panel p-4">3D rendering is unavailable. The interactive map and directions still work.
            <button className="text-brand-blue ml-2" onClick={()=>setFallback(false)}>Retry 3D</button>
          </div><CampusMap selected={b} select={item=>choose.current(item.code)}/>
        </> : <div className="map">
          <div ref={host} className="h-[340px] sm:h-[490px] xl:h-[540px] w-full cursor-grab active:cursor-grabbing" />
          <div className="absolute left-4 top-4 rounded-lg bg-black/40 border border-white/20 text-xs font-semibold px-3 py-2 text-cyan-200 pointer-events-none">{b.short} · {level(floor)}</div>
          <div className="absolute flex gap-2 right-3 bottom-20">
            <button className="tool" aria-label="Zoom in" onClick={()=>scene.current?.zoom(.8)}><Icon>add</Icon></button>
            <button className="tool" aria-label="Zoom out" onClick={()=>scene.current?.zoom(1.25)}><Icon>remove</Icon></button>
          </div>
          <div className="mapfooter">
            <button className="flex gap-1 items-center" onClick={()=>scene.current?.focus()}><Icon>center_focus_strong</Icon>Focus</button>
            <button className="flex gap-1 items-center" onClick={()=>scene.current?.overhead()}><Icon>layers</Icon>Top view</button>
            <button className="flex gap-1 items-center" onClick={()=>scene.current?.reset()}><Icon>restart_alt</Icon>Reset</button>
          </div>
        </div>}
        <p className="dim">Drag to orbit · Scroll or pinch to zoom · Select a building in the model or below</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">{buildings.map(item=>
          <button key={item.code} aria-pressed={b===item} className="minor" onClick={()=>choose.current(item.code)}><Icon>{item.icon}</Icon>{item.short}</button>)}</div>
      </div>
      <section className="panel stack p-5">
        <span className="eyebrow text-brand-blue">Zone {b.zone} · {b.type}</span><h2>{b.name}</h2>
        <p className="dim">{b.accessible}</p>
        <label className="field">Inspect floor<select value={floor} onChange={e=>setParams({building:b.code,floor:e.target.value})}>
          {Array.from({length:b.floors},(_,i)=><option key={i} value={i}>{level(i)}</option>)}</select></label>
        <div>{b.rooms.filter(r=>r.floor===floor).map(r=><Link key={r.id} className="py-3 border-t flex items-center justify-between gap-2 hover:text-brand-blue" to={routeTo(b,r)}>
          <span><strong>{r.id}</strong><span className="block text-sm">{r.name}</span></span><Icon>directions</Icon></Link>)}</div>
        <Link className="primary" to={routeTo(b,b.rooms.find(r=>r.floor===floor))}><Icon>navigation</Icon>Plan indoor route</Link>
      </section>
    </div>
  </Workspace>;
}
