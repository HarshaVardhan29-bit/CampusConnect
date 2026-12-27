import type { CampusCircular } from '../mock/announcements';
import type { historyTickets } from './tickets';

export function downloadText(name:string, content:string, mime='text/plain') {
  const url = URL.createObjectURL(new Blob([content], {type:mime+';charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;
  a.download=name;
  a.click();
  window.setTimeout(()=>URL.revokeObjectURL(url), 1000);
}
export function exportTickets(tickets: ReturnType<typeof historyTickets>) {
  const rows = [['Ticket','Issue','Status','Priority','Location','Technician','Updated note'],
    ...tickets.map(t => [t.ticketId,t.title,t.status,t.priority,t.location,t.technician?.name ?? '', t.note ?? ''])];
  const csv=rows.map(row=>row.map(value=>{
    const plain = /^[=+@\-\t\r]/.test(value) ? "'"+value : value;
    return '"' + plain.replace(/"/g,'""') + '"';
  }).join(',')).join('\r\n');
  downloadText('campus-tickets.csv','\uFEFF'+csv,'text/csv');
}
export function exportCirculars(items: CampusCircular[]) {
  downloadText('campus-circulars.txt',items.map(c=>[c.circularRef,c.title,c.publishedAt,c.author,c.content].join('\n')).join('\n\n'));
}
