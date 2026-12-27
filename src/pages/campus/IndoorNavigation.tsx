import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { byCode, buildings, level, roomLabel } from '../../campus/catalog';
import { planRoute, simulator } from '../../campus/indoor';
import { FloorPlan } from './FloorPlan';
import { Icon, Workspace } from './Workspace';

export default function IndoorNavigation({ simulation = false }: {simulation?: boolean}) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const b = byCode(params.get('building'));
  const to = b.rooms.find(r => r.id === params.get('to')) ?? b.rooms.find(r => r.floor > 0) ?? b.rooms[0];
  const from = b.rooms.find(r => r.id === params.get('from'))?.id || '';
  const accessible = params.get('access') === 'lift';
  const steps = useMemo(() => planRoute(b,from,to,accessible), [b,from,to,accessible]);
  const [position, setPosition] = useState(0);
  const index = Math.min(position, steps.length-1);
  const [running, play] = useState(false);
  const [view, show] = useState<number>();
  const here = steps[index], next = steps[index+1];
  const floor = view ?? here.floor;
  const remaining = steps.slice(index+1).reduce((sum,s)=>sum+s.meters,0);
  const query = { building:b.code, to:to.id, from, access:accessible?'lift':'stairs' };
  function jump(i:number) { setPosition(i); show(undefined); play(false); }
  useEffect(() => { jump(0); }, [steps]);
  useEffect(() => {
    if (!running || !next) return;
    return simulator.subscribe(steps,index,i=>{setPosition(i);show(undefined);if (i===steps.length-1) play(false);});
  },[running,index,next,steps]);
  const qs = new URLSearchParams(query).toString();
  return <Workspace title={simulation?'Guided walk':'Indoor navigation'} header={simulation?'Route simulator':'Route planner'}
    intro={simulation?'Follow the blue marker or advance one instruction at a time. This walk uses simulated positions.':'Choose a room and preview a route. This schematic uses simulated locations and does not track your device.'}
    actions={<Link className="minor" to={simulation?'/navigation/live?'+qs:'/navigation/directory?building='+b.code}>
      <Icon>arrow_back</Icon>{simulation?'Edit route':'Directory'}</Link>}>
    {!simulation && <div className="panel p-5 grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
      <label className="field">Building<select value={b.code} onChange={e=>setParams({building:e.target.value,access:query.access})}>
        {buildings.map(item=><option key={item.code} value={item.code}>{item.short}</option>)}</select></label>
      <label className="field">From<select value={from} onChange={e=>setParams({...query,from:e.target.value})}>
        <option value="">Main entrance</option>{b.rooms.map(r=><option key={r.id} value={r.id}>{roomLabel(r)}</option>)}</select></label>
      <label className="field">Destination<select value={to.id} onChange={e=>setParams({...query,to:e.target.value})}>
        {b.rooms.map(r=><option key={r.id} value={r.id}>{roomLabel(r)}</option>)}</select></label>
      <label className="flex items-center gap-2 font-semibold text-sm sm:col-span-2">
        <input type="checkbox" checked={accessible} onChange={e=>setParams({...query,access:e.target.checked?'lift':'stairs'})}/>Step-free route using the lift</label>
      <button className="primary" disabled={!next && steps.length===1} onClick={()=>navigate('/navigation/prototype?'+qs)}><Icon>navigation</Icon>Start guided walk</button>
    </div>}
    <div className="split">
      <div className="stack">
        <section className="panel p-4">
          <div className="flex justify-between gap-2 items-center flex-wrap"><h2>{b.short}</h2><span className="pill">Simulation · {level(floor)}</span></div>
          <div className="chiprow my-2">
            {Array.from({length:b.floors},(_,i)=><button key={i} className={floor===i?'primary':'minor'} onClick={()=>{play(false);show(i);}}>{level(i)}</button>)}
          </div>
          <FloorPlan b={b} floor={floor} steps={steps} index={index} destination={to.id} pick={id=>{jump(0);setParams({...query,to:id});}}/>
          <div className="flex items-center justify-between flex-wrap mt-3 gap-2">
            <span className="dim">Select a labelled room to change the destination.</span>
            <button onClick={()=>show(undefined)} className="text-brand-blue font-semibold text-sm">Locate marker</button>
          </div>
        </section>
        {simulation && <section className="panel p-5 stack">
          <div className="flex items-center gap-3" aria-live="polite">
            <span className="tile"><Icon>{next?.icon || 'flag'}</Icon></span>
            <div><strong className="text-base">{next?.instruction || 'You have arrived'}</strong>
              <p className="dim">{next ? next.meters+' m · '+level(next.floor) : roomLabel(to)}</p></div>
          </div>
          <div className="fill"><div className="bg-brand-blue transition-all" style={{width:((index+1)/steps.length*100)+'%'}}/></div>
          <div className="flex gap-2 flex-wrap">
            <button className="minor" onClick={()=>jump(0)}>Restart</button>
            <button className="minor" disabled={!index} onClick={()=>jump(index-1)}>Previous</button>
            <button className="primary" disabled={!next} onClick={()=>{show(undefined);play(!running);}}><Icon>{running?'pause':'play_arrow'}</Icon>{running?'Pause':'Play walk'}</button>
            <button className="minor" disabled={!next} onClick={()=>jump(index+1)}>Next step</button>
          </div>
        </section>}
      </div>
      <section className="panel p-5 stack">
        <div><p className="eyebrow text-brand-blue mb-2">{level(to.floor)} · {accessible?'Step-free':'Standard'}</p><h2>{roomLabel(to)}</h2>
          <p className="dim mt-1">{remaining ? remaining+' m remaining · About '+Math.ceil(remaining/65)+' min' : 'At destination'}</p></div>
        <ol>{steps.map((s,i)=><li key={i}>
          <button className={'w-full flex text-left gap-3 p-3 rounded-xl '+(index===i?'bg-blue-50 text-blue-800':'')} onClick={()=>jump(i)} aria-current={index===i?'step':undefined}>
            <span className={'rounded-full text-center text-xs font-bold w-7 h-7 leading-7 shrink-0 '+(i<=index?'bg-brand-blue text-white':'bg-slate-100')}>{i+1}</span>
            <span className="font-medium text-sm">{s.instruction}<span className="dim block">{level(s.floor)} · {s.meters} m</span></span>
          </button>
        </li>)}</ol>
        <Link className="minor" to={'/campus/digital-twin?building='+b.code+'&floor='+floor}><Icon>view_in_ar</Icon>View building in 3D</Link>
      </section>
    </div>
  </Workspace>;
}
