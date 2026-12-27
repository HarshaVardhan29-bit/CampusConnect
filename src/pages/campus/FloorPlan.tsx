import { door, type Step } from '../../campus/indoor';
import { level, type Building } from '../../campus/catalog';

export function FloorPlan({ b, floor, steps, index, destination, pick }: {
  b: Building; floor: number; steps: Step[]; index: number; destination: string; pick: (id:string) => void;
}) {
  const current = steps[index];
  return <div className="map">
    <svg viewBox="0 0 640 360" role="group" aria-label={b.short+' indoor plan, '+level(floor)}>
      <defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#2b4059"/></pattern></defs>
      <rect width="640" height="360" fill="url(#grid)"/>
      <path d="M32 38H608V322H32Z" fill="#1a3050" stroke="#91abc8" strokeWidth="3" />
      <path d="M32 155H608V213H32Z M50 213V322H94V213" fill="#293f61"/>
      {[0,1,2,3,4,5].map(i=><rect key={i} x={i%3*180+67} y={i<3?51:226} width="159" height="83" rx="5" fill="#233857" stroke="#486485" />)}
      <rect x="52" y="216" width="46" height="108" fill="#293f61"/>
      {floor===0 && <text x="73" y="346" fontSize="15" textAnchor="middle" fill="#bce7fd">Entrance</text>}
      <g fontSize="16" textAnchor="middle" fill="#aecae1">
        <text x="235" y="147">Stairs</text><text x="566" y="147">Lift</text>
        <text x="326" y="147">N ↑</text>
      </g>
      {b.rooms.filter(r=>r.floor===floor).map(r=>{
        const p=door(r), y=r.slot===2?226:51;
        return <g key={r.id} transform={`translate(${p.x} ${y})`} role="button" aria-label={'Set destination '+r.id} tabIndex={0}
          onClick={()=>pick(r.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(r.id);}}} className="cursor-pointer">
          <rect x="-79" width="158" height="83" rx="5" stroke={destination===r.id?'#51e5fe':'#75a4dc'} strokeWidth="2" fill={destination===r.id?'#095586':'#324e77'}/>
          <text textAnchor="middle" y="37" fill="white" fontSize="21" fontWeight="bold">{r.id}</text>
          <text textAnchor="middle" y="59" fill="#cbe5ff" fontSize="15">{r.kind}</text>
        </g>;
      })}
      {steps.map((s,i) => {
        const prev = steps[i-1];
        if (!prev || prev.floor!==floor || s.floor!==floor) return null;
        return <line key={i} x1={prev.x} y1={prev.y} x2={s.x} y2={s.y} stroke={i<=index?'#29dec8':'#70abff'} strokeWidth="6" strokeLinecap="round" strokeDasharray={i<=index?'':'7 10'}/>;
      })}
      {steps.filter(s=>s.floor===floor).map((s,i)=><circle key={i} cx={s.x} cy={s.y} r="5" fill="#d2efff"/>)}
      {current.floor===floor && <g style={{ transform:'translate('+current.x+'px,'+current.y+'px)', transition:'transform .75s ease' }}>
        <circle r="24" fill="#4084ff55"/><circle r="12" fill="#356df3" stroke="white" strokeWidth="4"/>
      </g>}
    </svg>
    <div className="mapfooter"><span>● Simulated position</span><span className="text-teal-300">━━ Walked</span><span className="text-blue-300">┄┄ Planned route</span></div>
  </div>;
}
