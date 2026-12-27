import { mockNotifications } from '../mock/notifications';
import { demoStore } from './session';
import type { UserRole } from '../types/common';
import type { NotificationItem } from '../types/notification';

export type Message = NotificationItem & { archived?: boolean };
const general = mockNotifications.filter(m => !m.linkedTicketId && m.category !== 'Faculty');
export const messages = demoStore<Record<UserRole, Message[]>>('messages', {
  student: general, faculty: mockNotifications,
  staff: general.filter(m => m.category === 'System & Maintenance' || m.category === 'IoT Telemetry'),
  supervisor: general.filter(m => m.category === 'System & Maintenance' || m.category === 'IoT Telemetry'),
});
export function notify(role: UserRole, title: string, summary: string, ticketId?: string) {
  const message: Message = {
    id: crypto.randomUUID(), title, summary, linkedTicketId: ticketId,
    priority: 'Standard', category: ticketId ? 'Complaints & Tickets' : 'System & Maintenance', timestamp: new Date().toLocaleString(), read: false,
  };
  messages.set(all => ({ ...all, [role]: [message, ...all[role]] }));
}
