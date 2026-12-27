import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { level, match, routeTo } from '../../campus/catalog';
import { useFaculty } from '../../campus/faculty';
import { SearchInput } from '../../components/common/SearchInput';
import { Modal } from '../../components/common/Modal';
import { Empty, Icon, Workspace } from '../campus/Workspace';
import { usePortalRole } from '../../demo/session';

export default function FacultyDirectory() {
  const roster = useFaculty();
  const role = usePortalRole();
  const [params, setParams] = useSearchParams();
  const [q, search] = useState(params.get('q') ?? '');
  const [dept, filterDept] = useState('');
  const [rank, filterRank] = useState('');
  const [today, toggle] = useState(false);
  const member = roster.find(p=>p.id===params.get('person'));
  const shown = roster.filter(p=>(!dept || p.department===dept) && (!rank || p.designation===rank) && (!today || p.isAvailableToday)
    && match(q, [p.name,p.department,p.title,p.email,p.building.short,p.room.id,...p.researchInterests]));
  const reset = () => { search(''); filterDept(''); filterRank(''); toggle(false); };
  return <Workspace title="Faculty directory" header="University directory" intro="Find a lecturer by name, department or research interest. Office hours are demonstration schedules."
    actions={role==='faculty' && <Link className="primary" to="/faculty/profile"><Icon>manage_accounts</Icon>My profile</Link>}>
    <section className="panel p-5 grid sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr] items-end gap-4">
      <div className="sm:col-span-2 xl:col-span-1"><SearchInput type="search" value={q} onChange={e=>search(e.target.value)} onClear={()=>search('')}
        aria-label="Search faculty" placeholder="Search by name, office or research" shortcutBadge=""/></div>
      <label className="field">Department<select value={dept} onChange={e=>filterDept(e.target.value)}>
        <option value="">All departments</option>{[...new Set(roster.map(p=>p.department))].map(d=><option key={d}>{d}</option>)}</select></label>
      <label className="field">Designation<select value={rank} onChange={e=>filterRank(e.target.value)}>
        <option value="">All designations</option>{roster.map(p=><option key={p.id}>{p.designation}</option>)}</select></label>
      <label className="flex gap-2 items-center"><input type="checkbox" checked={today} onChange={e=>toggle(e.target.checked)}/>Available today</label>
      <div className="flex gap-3 justify-end xl:col-span-2">
        <span role="status" className="text-slate-500">{shown.length} of {roster.length} faculty</span>
        <button onClick={reset} className="text-brand-blue font-semibold">Reset filters</button>
      </div>
    </section>
    {shown.length===0 ? <Empty reset={reset}/> : <div className="cards">
      {shown.map(p=><article key={p.id} className="panel p-5 stack">
        <div className="flex items-start gap-3">
          <span className="rounded-full bg-brand-dark text-brand-cyan text-base font-bold h-12 w-12 shrink-0 grid place-items-center">{p.initials}</span>
          <div><h2>{p.name}</h2><p className="dim mt-1">{p.title}</p></div>
        </div>
        <div className="flex flex-wrap items-center gap-2"><span className="pill">{p.department}</span>
          <span className={'text-xs font-semibold '+(p.isAvailableToday?'text-emerald-700':'text-slate-500')}>{p.isAvailableToday?'● Available today':'By appointment'}</span></div>
        <div className="flex-1 border-t pt-4 space-y-3">
          <p className="flex gap-2 text-sm items-center"><Icon>location_on</Icon>{p.building.short} · {p.room.id}</p>
          <p className="flex gap-2 text-sm items-center"><Icon>schedule</Icon>{p.consultationHours}</p>
          <p className="dim">{p.researchInterests.join(' · ')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="primary flex-1" onClick={()=>setParams({person:p.id})}>View profile</button>
          <Link className="minor" to={routeTo(p.building,p.room)}><Icon>directions</Icon>Directions</Link>
        </div>
      </article>)}
    </div>}
    {member && <Modal isOpen onClose={()=>setParams({}, {replace:true})} title={member.name} subtitle={member.title}
      footer={<div className="flex flex-wrap gap-2 justify-end">
        <a className="minor" href={'mailto:'+member.email}><Icon>mail</Icon>Email</a>
        <Link className="primary" to={routeTo(member.building,member.room)}>Directions to office</Link>
      </div>}>
      <div className="space-y-4">
        <p>{member.department} · {member.degree}</p>
        {member.bio && <p>{member.bio}</p>}
        <div><strong>Research interests</strong><p>{member.researchInterests.join(', ')}</p></div>
        <div><strong>Consultations</strong><p>{member.consultationHours}</p><p>{member.email}</p></div>
        <div><strong>Office</strong><p>{member.building.name} · {level(member.room.floor)} · {member.room.id}</p></div>
      </div>
    </Modal>}
  </Workspace>;
}
