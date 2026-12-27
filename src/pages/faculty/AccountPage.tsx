import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { facultySettings } from '../../campus/faculty';
import { usePortalRole, profiles, preferences, dashboard } from '../../demo/session';
import { Icon, Workspace } from '../campus/Workspace';

export default function AccountPage() {
  const active = usePortalRole();
  const { pathname } = useLocation();
  const role = pathname === '/maintenance/profile' && active !== 'supervisor' ? 'staff' : active;
  const faculty = role === 'faculty';
  const profile = profiles.use()[role];
  const details = facultySettings.use();
  const alerts = preferences.use()[role];
  const [draft, edit] = useState(profile);
  const [info, change] = useState(details);
  const [on, enable] = useState(alerts);
  const [message, report] = useState('');
  function reset() { edit(profile); change(details); enable(alerts); report(''); }
  return <Workspace title="My profile & settings" header="My profile" intro="Changes apply to this demo tab. Use sample information only."
    actions={<Link className="minor" to={dashboard[role]}><Icon>dashboard</Icon>Dashboard</Link>}>
    <div className="rounded-2xl bg-gradient-to-r from-brand-dark to-[#203f74] text-white p-6 flex flex-wrap gap-5 items-center">
      <div className="h-16 w-16 rounded-full bg-white/10 border border-cyan-300/50 font-bold text-2xl flex items-center justify-center text-brand-cyan">
        {profile.name.replace(/^(Prof|Dr)\. /,'').split(' ').map(v=>v[0]).slice(0,2).join('')}</div>
      <div className="flex-1 min-w-[160px]"><p className="eyebrow text-brand-cyan">{role} portal</p>
        <h2 className="my-1">{profile.name}</h2><p className="text-sm text-slate-200">{profile.subtitle}</p></div>
      {faculty && <Link className="minor" to="/directory/faculty?person=fac-05">Directory preview<Icon>arrow_forward</Icon></Link>}
    </div>
    <form className="split" onChange={()=>report('')} onSubmit={e=>{
      e.preventDefault();
      if (!draft.name.trim() || !draft.subtitle.trim() || (faculty && (!info.interests.trim() || !info.consultationHours.trim())))
        return report('Complete the required fields before saving.');
      profiles.set(all=>({...all,[role]:{name:draft.name.trim(),subtitle:draft.subtitle.trim()}}));
      if (faculty) facultySettings.set(info);
      preferences.set(all=>({...all,[role]:on}));
      report('Saved for this demo tab.');
    }}>
      <div className="stack">
        <section className="panel p-5 stack">
          <h2>Personal information</h2>
          <label className="field">Display name<input value={draft.name} maxLength={60} required onChange={e=>edit({...draft,name:e.target.value})}/></label>
          <label className="field">Profile headline<input value={draft.subtitle} maxLength={90} required onChange={e=>edit({...draft,subtitle:e.target.value})}/></label>
          <div className="dim">Role and institutional details are read-only.</div>
        </section>
        {faculty && <section className="panel p-5 stack">
          <h2>Faculty directory</h2>
          <p>Electrical Engineering · Engineering B · B-308</p>
          <label className="field">About me<textarea rows={3} maxLength={480} value={info.bio} onChange={e=>change({...info,bio:e.target.value})}/></label>
          <label className="field">Research interests, separated by commas<input required maxLength={240} value={info.interests} onChange={e=>change({...info,interests:e.target.value})}/></label>
          <label className="field">Consultation hours<input required maxLength={100} value={info.consultationHours} onChange={e=>change({...info,consultationHours:e.target.value})}/></label>
          <label><input type="checkbox" checked={info.isAvailableToday} onChange={e=>change({...info,isAvailableToday:e.target.checked})}/> Available today</label>
          <label><input type="checkbox" checked={info.showHours} onChange={e=>change({...info,showHours:e.target.checked})}/> Show consultation hours in directory</label>
        </section>}
      </div>
      <div className="stack">
        <section className="panel p-5 stack">
          <h2>Notifications</h2>
          <label className="flex items-start gap-2"><input className="mt-1" type="checkbox" checked={on} onChange={e=>enable(e.target.checked)}/>Show unread alerts in the header</label>
          <h2 className="pt-4 border-t">Account security</h2>
          <p className="dim">This preview has no authenticated session. Password changes and device management require the account service.</p>
          <Link className="minor" to="/login"><Icon>switch_account</Icon>Switch demo role</Link>
        </section>
        <div className="flex gap-2 flex-wrap">
          <button type="button" className="minor" onClick={reset}>Discard edits</button>
          <button className="primary flex-1" type="submit">Save changes</button>
        </div>
        <p role="status" className="font-semibold text-blue-800">{message}</p>
      </div>
    </form>
  </Workspace>;
}
