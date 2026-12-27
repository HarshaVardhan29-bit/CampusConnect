import { facultyTicketsList, initialComplaints, type StudentComplaint, type FacultyServiceTicket } from '../mock/ticketHistory';
import { mockTechnicians, mockWorkOrders } from '../mock/maintenance';
import type { MaintenanceWorkOrder } from '../types/maintenance';
import { demoStore, identities, profiles } from './session';
import { notify } from './messages';

type Reporter = 'student' | 'faculty';
type Order = MaintenanceWorkOrder & {
  owner?: Reporter;
  note?: string;
  files?: string[];
  events?: StudentComplaint['timeline'];
};
type Report = Pick<Order, 'title' | 'category' | 'description' | 'location' | 'priority' | 'files'>;

function seedOrder(ticket: StudentComplaint | FacultyServiceTicket, owner: Reporter): Order {
  const work = mockWorkOrders.find(o => o.ticketId === ticket.ticketId);
  const assigned = 'nodeTag' in ticket ? ticket.assignedTechnician : ticket.technician;
  return {
    ...work, id: ticket.ticketId, ticketId: ticket.ticketId, reportedAt: ticket.filedAt,
    owner, reportedBy: identities[owner].name, title: ticket.title, description: ticket.description,
    location: ticket.location, category: ticket.category, priority: ticket.priority,
    status: ticket.status === 'Pending Triage' ? 'Pending' : ticket.status === 'Scheduled' ? 'In Progress'
      : ticket.status === 'Escalated' ? 'Rejected' : ticket.status,
    assignedTo: assigned?.name ?? work?.assignedTo,
    files: 'nodeTag' in ticket ? ticket.attachments : [],
    events: 'nodeTag' in ticket ? ticket.timeline : [],
  };
}
const history: Order[] = [
  ...initialComplaints.map(t => seedOrder(t, 'student')),
  ...facultyTicketsList.map(t => seedOrder(t, 'faculty')),
];
const remaining = mockWorkOrders.filter(o => !history.some(h => h.ticketId === o.ticketId))
  .map(o => ({ ...o, owner: o.reportedBy === identities.faculty.name ? 'faculty' as const : undefined }));
export const orders = demoStore<Order[]>('orders', [...history, ...remaining]);

export function createTicket(owner: Reporter | 'supervisor', report: Report) {
  if (![report.title, report.description, report.location].every(v => v.trim())) return '';
  const next = Math.max(1048, ...orders.get().map(o => Number(o.ticketId.split('-').pop()))) + 1;
  const ticketId = '#CMP-' + next;
  const reportedAt = new Date().toLocaleString();
  const order: Order = {
    ...report, id: ticketId, ticketId, status: 'Pending', reportedBy: profiles.get()[owner].name,
    owner: owner === 'supervisor' ? undefined : owner, reportedAt, events: [{ step: 'Submitted for triage', time: reportedAt, done: true }],
  };
  orders.set(all => [order, ...all]);
  if (owner !== 'supervisor') notify(owner, ticketId + ' submitted', report.title, ticketId);
  notify('staff', ticketId + ' pending', report.title, ticketId);
  notify('supervisor', ticketId + ' pending', report.title, ticketId);
  return ticketId;
}

export function updateOrder(id: string, changes: Partial<Pick<Order, 'status' | 'assignedTo' | 'progressPercent' | 'note'>>) {
  const order = orders.get().find(o => o.ticketId === id);
  if (!order) return;
  const event = { step: [changes.status, changes.note].filter(Boolean).join(' · '), time: new Date().toLocaleString(), done: true };
  orders.set(all => all.map(o => o === order ? {
    ...o, ...changes, events: [...(order.events ?? []).filter(e => e.done), event],
  } : o));
  if (order.owner) notify(order.owner, id + ' updated', event.step, id);
}
export function assignOrder(ticketId: string, name: string) {
  updateOrder(ticketId, { status: 'In Progress', assignedTo: name, progressPercent: 20, note: 'Assigned to ' + name });
}

export function historyTickets(data: Order[], owner: Reporter) {
  return data.filter(o => o.owner === owner).map(o => {
    const tech = mockTechnicians.find(t => t.name === o.assignedTo);
    const person = o.assignedTo ? {
      name: o.assignedTo, role: tech?.roleTitle || 'Facilities technician', avatarInitials: tech?.initials ?? 'MC',
      phoneExt: tech?.phoneExt ?? '4000', rating: tech?.rating ?? 4.8,
    } : undefined;
    const status: StudentComplaint['status'] = o.status === 'Pending' ? 'Pending Triage'
      : o.status === 'Rejected' ? 'Escalated' : o.status === 'Accepted' ? 'In Progress' : o.status;
    const old = initialComplaints.find(t => t.ticketId === o.ticketId);
    const detail = facultyTicketsList.find(t => t.ticketId === o.ticketId);
    const summary = o.note || (status === 'Resolved' ? 'Completed' : person?.name || 'Awaiting triage');
    return {
      ...detail, ...old, id: o.ticketId, ticketId: o.ticketId, category: o.category, description: o.description,
      priority: o.priority, title: o.title, issue: o.title, location: o.location, status, filedAt: o.reportedAt,
      nodeTag: old?.nodeTag || 'Demo location', timeline: o.events ?? [], attachments: o.files ?? [],
      assignedTechnician: person, technician: person, eta: summary, dispatchInfo: summary,
      urgency: o.priority, reportedAt: o.reportedAt, note: o.note,
    };
  });
}
export const useHistoryTickets = (role: Reporter) => historyTickets(orders.use(), role);
export function stats(items: { status: string }[]) {
  const count = (status: string) => items.filter(t => t.status === status).length;
  const total = items.length, resolved = count('Resolved'), pending = count('Pending Triage');
  return { total, resolved, pending, open: total - resolved, active: count('In Progress'), escalated: count('Escalated') };
}
