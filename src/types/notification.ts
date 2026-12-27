export type NotificationCategory =
  | 'System & Maintenance'
  | 'Complaints & Tickets'
  | 'Academic'
  | 'IoT Telemetry'
  | 'Grants'
  | 'Faculty';

export type NotificationPriority = 'Urgent' | 'Action Required' | 'Standard' | 'Info';

export interface NotificationItem {
  id: string;
  title: string;
  summary: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  timestamp: string;
  read: boolean;
  linkedTicketId?: string;
  actionLabel?: string;
  details?: {
    source: string;
    location: string;
    technician?: string;
    vehicle?: string;
    eta?: string;
    deliveryStatus: {
      push: boolean;
      sms: boolean;
      inApp: boolean;
    };
  };
}
