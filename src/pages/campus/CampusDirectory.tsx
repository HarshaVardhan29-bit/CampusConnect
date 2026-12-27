import { Link, useSearchParams } from 'react-router-dom';
import { buildings, byCode, level, match, roomFields, routeTo, type Building } from '../../campus/catalog';
import { SearchInput } from '../../components/common/SearchInput';
import { Empty, Icon, Workspace } from './Workspace';
import CampusMap from './CampusMap';

export default function CampusDirectory() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const kind = params.get('type') || '';
  const types = [...new Set(buildings.map(b => b.type))];
  const results = buildings.filter(b => (!kind || b.type === kind) &&
    match(q, [b.name,b.short,b.code,b.type,...b.departments,...b.rooms.flatMap(roomFields)]));
  const chosen = byCode(params.get('building'));
  const b = results.includes(chosen) ? chosen : results[0] ?? chosen;
  const matches = b.rooms.filter(r => match(q, roomFields(r)));
  const requested = Number(params.get('floor') ?? -1);
  const floor = Number.isInteger(requested) && requested >= 0 && requested < b.floors ? requested : q && matches.length ? matches[0].floor : 0;
  function select(next: Building) {
    setParams({ building: next.code, ...(results.includes(next) ? { q, type: kind } : {}) });
  }
  return <Workspace title="Campus navigation" header="Building directory" intro="Find a building, room or faculty office and plan a route from the entrance."
    actions={<><Link className="minor" to="/explore-campus"><Icon>explore</Icon>Explore campus</Link>
      <Link className="primary" to="/campus/digital-twin"><Icon>view_in_ar</Icon>3D campus</Link></>}>
    <div className="panel px-4 pt-4 pb-2">
      <SearchInput type="search" placeholder="Search buildings, rooms, facilities or faculty" aria-label="Search campus" value={q}
        onChange={e => setParams({ q: e.target.value, type: kind }, { replace: true })} onClear={() => setParams({ type:kind })} shortcutBadge="" />
      <div className="chiprow mt-2">
        {['', ...types].map(t => <button key={t} className={t === kind ? 'primary':'minor'} onClick={() => setParams({ q, type:t })}>{t || 'All buildings'}</button>)}
      </div>
    </div>
    {!results.length ? <Empty reset={() => setParams({})}/> : <>
      <div className="split">
        <CampusMap selected={b} select={select}/>
        <section className="panel p-5 stack" aria-live="polite">
          <div className="flex items-center justify-between"><div className="tile"><Icon>{b.icon}</Icon></div><span className="pill">Zone {b.zone}</span></div>
          <div><h2>{b.name}</h2><p className="dim mt-1">{b.departments.join(' · ')}</p></div>
          <div className="flex gap-6"><div><strong className="text-xl">{b.floors}</strong><p className="dim">Floors</p></div>
            <div><strong className="text-xl">{b.rooms.length}</strong><p className="dim">Listed rooms</p></div></div>
          <div className="border-t pt-4 space-y-3 text-sm">
            <p className="flex gap-2"><Icon>schedule</Icon>{b.hours}</p>
            <p className="flex gap-2"><Icon>accessible</Icon>{b.accessible}</p>
          </div>
          <Link className="primary" to={routeTo(b,q ? matches[0] : undefined)}><Icon>directions</Icon>Plan indoor route</Link>
        </section>
      </div>
      <section>
        <div className="flex justify-between items-center mb-3 flex-wrap gap-2"><h2>Building directory</h2><span className="dim">{results.length} of {buildings.length} buildings</span></div>
        <div className="cards">
          {results.map(item => <button key={item.code} aria-pressed={item===b} onClick={() => select(item)}
            className={'panel p-4 flex gap-3 items-center text-left hover:shadow-md ' + (item===b?'ring-2 ring-brand-blue':'')}>
            <span className="tile"><Icon>{item.icon}</Icon></span><span className="flex-1"><strong>{item.short}</strong><span className="block dim">{item.type} · {item.floors} floors</span></span>
            <Icon>{item===b?'check_circle':'chevron_right'}</Icon>
          </button>)}
        </div>
      </section>
      <section className="panel p-5">
        <h2>{b.short} · Floor directory</h2>
        <div className="chiprow my-3">{Array.from({length:b.floors},(_,n) => <button className={floor===n?'primary':'minor'} key={n}
          onClick={() => setParams({ q, type: kind, building:b.code, floor:String(n) })}>{level(n)}</button>)}</div>
        {b.rooms.filter(r => r.floor === floor).map(r => <div key={r.id} className="flex flex-wrap gap-3 items-center border-t py-4">
          <span className="pill">{r.id}</span><div className="flex-1 min-w-[120px]"><strong>{r.name}</strong><p className="dim">{r.kind}</p></div>
          <Link className="minor" to={routeTo(b,r)} aria-label={'Directions to '+r.id}><Icon>directions_walk</Icon>Directions</Link>
        </div>)}
      </section>
    </>}
  </Workspace>;
}
