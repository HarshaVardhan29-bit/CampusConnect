import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PortalLayout } from '../../layouts/PortalLayout';
import { usePortalRole } from '../../demo/session';
import { mockTechnicians } from '../../mock/maintenance';
import { orders, assignOrder } from '../../demo/tickets';
import { SearchInput } from '../../components/common/SearchInput';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Button } from '../../components/common/Button';

export default function WorkOrdersPage() {
  const navigate = useNavigate();
  const active = usePortalRole();
  const role = active === 'supervisor' ? active : 'staff';
  const [params] = useSearchParams();
  const [q, search] = useState(params.get('ticket') ?? '');
  const [status, filter] = useState('');
  const results = orders.use().filter(o => (!status || status === o.status) &&
    [o.ticketId, o.title, o.location, o.assignedTo].join(' ').toLowerCase().includes(q.trim().toLowerCase()));
  return <PortalLayout role={role} activePath="/maintenance/work-orders" onNavigate={navigate} pageTitle="Work orders">
    <h1 className="text-headline-lg font-bold mb-4">Work orders</h1>
    <div className="flex flex-wrap gap-3 mb-4">
      <SearchInput className="flex-1 min-w-[180px]" placeholder="Search by ticket, building or technician" value={q} onChange={e => search(e.target.value)} onClear={() => search('')} shortcutBadge="" />
      <select aria-label="Filter by status" className="rounded-lg p-2 border" value={status} onChange={e => filter(e.target.value)}>
        <option value="">All statuses</option>
        {['Pending','In Progress','Rejected','Resolved'].map(s => <option key={s}>{s}</option>)}
      </select>
    </div>
    {!results.length && <p role="status">No matching work orders. Try a different search or status.</p>}
    {results.map(o => <article key={o.id} className="rounded-xl bg-white border p-5 mb-3 flex flex-wrap items-center gap-4">
      <div className="flex-1 min-w-[170px]">
        <span className="font-semibold text-brand-blue mr-2">{o.ticketId}</span><StatusBadge status={o.status}/>
        <h2 className="font-semibold mt-2">{o.title}</h2><p className="text-sm text-slate-600">{o.location} · {o.assignedTo || 'Unassigned'}</p>
        {o.note && <p className="mt-1">{o.note}</p>}
      </div>
      {role === 'supervisor' && o.status !== 'Resolved' && <select aria-label={'Assign ' + o.ticketId} value={o.assignedTo || ''} className="border rounded-lg p-2 max-w-full"
        onChange={e => assignOrder(o.ticketId, e.target.value)}>
        <option disabled value="">Assign technician</option>
        {mockTechnicians.map(t => <option key={t.id}>{t.name}</option>)}
      </select>}
      {role === 'staff' && (o.status === 'Pending' || o.status === 'In Progress') &&
        <Button variant="brand" onClick={() => navigate('/maintenance/staff?ticket=' + encodeURIComponent(o.ticketId))}>Review order</Button>}
    </article>)}
  </PortalLayout>;
}
