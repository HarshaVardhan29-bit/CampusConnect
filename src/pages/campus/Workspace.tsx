import { useContext, ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { usePortalRole } from '../../demo/session';
import './campus.css';
import {Context} from '../../live/client';

export const Icon = ({ children }: {children: string}) => <span aria-hidden="true" className="material-symbols-outlined">{children}</span>;
export function Workspace({ title, header, intro, actions, children }: {
  title: string; header: string; intro: string; actions?: ReactNode; children: ReactNode;
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const role = usePortalRole();
  if(useContext(Context))return <div className="campus">
    <div className="welcome"><div><div className="eyebrow">Indoor simulation · sample buildings</div><h1>{title}</h1><p>{intro}</p></div>
    <div className="row">{actions}</div></div>
    <p className="warning">Practice routes only. These rooms and distances are independent of the MRU map.</p>{children}</div>;
  return <PortalLayout pageTitle={header} role={pathname === '/maintenance/profile' && role !== 'supervisor' ? 'staff' : role}
    onNavigate={navigate} activePath={pathname.startsWith('/navigation/') ? '/navigation/directory' : pathname}>
    <div className="campus animate-fadeIn">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-headline-lg font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-slate-600 max-w-2xl">{intro}</p>
        </div>
        <div className="flex flex-wrap gap-2">{actions}</div>
      </div>
      {children}
    </div>
  </PortalLayout>;
}
export function Empty({ reset }: {reset: () => void}) {
  return <div role="status" className="panel p-8 text-center">
    <Icon>search_off</Icon><p className="font-semibold mt-2 mb-3">No matches for these filters</p>
    <button className="text-brand-blue font-semibold" onClick={reset}>Clear filters</button>
  </div>;
}
