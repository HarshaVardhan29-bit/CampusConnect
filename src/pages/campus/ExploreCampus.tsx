import { useState } from 'react';
import { Link } from 'react-router-dom';
import { buildings, match, roomFields, level, routeTo, type Building } from '../../campus/catalog';
import { demoStore } from '../../demo/session';
import { SearchInput } from '../../components/common/SearchInput';
import { Empty, Icon, Workspace } from './Workspace';
import CampusMap from './CampusMap';

const saved = demoStore<string[]>('savedSpaces', []);
export default function ExploreCampus() {
  const [building, select] = useState<Building>(buildings[1]);
  const [filter, setFilter] = useState('All spaces');
  const [query, setQuery] = useState('');
  const bookmarks = saved.use();
  const spaces = buildings.flatMap(b => b.rooms.map(r => ({ b, r, key:b.code+'/'+r.id }))).filter(({b,r,key}) =>
    match(query, [...roomFields(r), b.short, b.name]) && (filter === 'All spaces' ||
      (filter === 'Saved' ? bookmarks.includes(key) : filter === 'Quiet areas' ? b.occupancy < 50 : r.kind === filter)));
  return <Workspace title="Explore campus" header="Facilities" intro="Compare study spaces, labs and services. Occupancy and environmental readings are simulated."
    actions={<Link to="/navigation/directory" className="minor"><Icon>map</Icon>Building directory</Link>}>
    <div className="split">
      <CampusMap selected={building} select={select} density />
      <section className="panel p-5 stack" aria-live="polite">
        <div className="flex items-center justify-between gap-2">
          <span className="eyebrow text-slate-500">Zone {building.zone}</span><span className="pill">Simulated</span>
        </div>
        <h2>{building.name}</h2>
        <div>
          <div className="flex items-center justify-between mb-2"><strong>Occupancy</strong><b>{building.occupancy}%</b></div>
          <div className="fill"><div className={building.occupancy>80?'bg-amber-500':building.occupancy>50?'bg-blue-500':'bg-emerald-500'} style={{width:building.occupancy+'%'}}/></div>
          <p className="dim mt-2">{building.occupancy>80?'Busy · Try a quieter area':building.occupancy>50?'Moderate activity':'Quiet area'}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[[building.temperature,'Temperature'],[building.aqi,'Air quality index'],[building.sensors,'Sensors'],[building.rooms.length,'Spaces']].map(([val,k]) =>
            <div key={k} className="bg-surface-container-low rounded-xl p-3"><strong className="text-lg">{val}</strong><p className="dim">{k}</p></div>)}
        </div>
        <Link className="primary" to={'/campus/digital-twin?building='+building.code}><Icon>view_in_ar</Icon>View in 3D</Link>
      </section>
    </div>
    <div><h2>Find a space</h2><div className="mt-3">
      <SearchInput type="search" aria-label="Search facilities" value={query} onChange={e=>setQuery(e.target.value)} onClear={()=>setQuery('')} placeholder="Try lecture hall, media or B-204" shortcutBadge=""/></div>
      <div className="chiprow mt-3">{['All spaces','Lab','Lecture hall','Office','Facility','Quiet areas','Saved'].map(k=>
        <button key={k} className={filter===k?'primary':'minor'} onClick={()=>setFilter(k)}>{k}{k==='Saved' && ' ('+bookmarks.length+')'}</button>)}</div>
    </div>
    {spaces.length === 0 ? <Empty reset={()=>{setQuery('');setFilter('All spaces');}}/> :
      <div className="cards">{spaces.map(({b,r,key})=><article key={key} className="panel p-5 stack">
        <div className="flex justify-between items-center">
          <span className="pill">{r.kind}</span>
          <button className="tool" aria-label={'Save '+r.name} aria-pressed={bookmarks.includes(key)}
            onClick={()=>saved.set(list=>list.includes(key)?list.filter(k=>k!==key):[...list,key])}>
            <Icon>{bookmarks.includes(key)?'bookmark_added':'bookmark_border'}</Icon></button>
        </div>
        <div className="flex-1"><h3 className="font-bold text-base">{r.name}</h3><p className="dim mt-1">{b.short} · {level(r.floor)} · {r.id}</p></div>
        <div className="flex flex-wrap items-center gap-3 justify-between border-t pt-3">
          <button className="text-sm text-brand-blue font-semibold" onClick={()=>{select(b);window.scrollTo(0,0);}}>Show on map</button>
          <Link className="minor" to={routeTo(b,r)}><Icon>directions</Icon>Directions</Link>
        </div>
      </article>)}</div>}
  </Workspace>;
}
