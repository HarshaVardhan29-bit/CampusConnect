import { useState } from 'react';
import { buildings, roomLabel } from '../../campus/catalog';
import { reserve, reservations } from '../../demo/bookings';

const spaces = buildings.flatMap(b=>b.rooms
  .filter(r => r.kind==='Lecture hall' || r.kind==='Lab')
  .map(r => b.short+' · '+roomLabel(r)));
const times=['09:00 – 11:00','11:30 – 13:30','14:00 – 16:00','16:30 – 18:30'];
export function ReservationForm({ close }: {close:()=>void}) {
  const [error, report] = useState('');
  const now = new Date();
  const today = new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const list=reservations.use();
  return <form className="space-y-4" id="reserve-space" onSubmit={e=>{
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const problem=reserve({space:String(data.get('space')),date:String(data.get('date')),slot:String(data.get('slot')),equipment:data.getAll('equipment').map(String)});
    if(problem)report(problem); else close();
  }}>
    <label className="block">Facility<select name="space" className="w-full rounded-lg p-3 mt-1 bg-surface-container-low">
      {spaces.map(s=><option key={s}>{s}</option>)}</select></label>
    <div className="grid sm:grid-cols-2 gap-3">
      <label>Date<input required className="w-full bg-surface-container-low rounded-lg p-3" name="date" type="date" min={today} defaultValue={today}/></label>
      <label>Time slot<select name="slot" className="w-full bg-surface-container-low rounded-lg p-3">{times.map(t=><option key={t}>{t}</option>)}</select></label>
    </div>
    <fieldset><legend className="font-semibold mb-2">Equipment</legend>
      {['Projector and audio','Workstation network','Oscilloscopes'].map(e=><label key={e} className="block">
        <input type="checkbox" name="equipment" value={e}/> {e}</label>)}</fieldset>
    {error && <p className="text-red-700" role="alert">{error}</p>}
    {list.map((r,i)=><div className="p-3 border rounded-lg" key={r.space+r.date+r.slot}>
      <strong>{r.space}</strong><p>{r.date} · {r.slot}</p><p>{r.equipment.join(', ')}</p>
      <button type="button" onClick={()=>reservations.set(all=>all.filter((_,idx)=>idx!==i))} className="text-red-700">Cancel reservation</button>
    </div>)}
  </form>;
}
