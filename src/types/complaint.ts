export type UserRole = 'student' | 'faculty' | 'staff' | 'supervisor';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  avatarUrl?: string;
  status: 'online' | 'busy' | 'offline';
  cohort?: string;
  rfidCardStatus?: 'Synced' | 'Pending';
  attendanceRate?: string;
}

export type TicketStatus = 'Pending Triage' | 'In Progress' | 'Resolved' | 'Scheduled' | 'Escalated';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Emergency';
export type TicketCategory = 'HVAC & Climate' | 'Network & IT' | 'Audiovisual' | 'Lab Equipment' | 'Electrical' | 'Plumbing' | 'Civil & Infrastructure';

export interface ComplaintTicket {
  id: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  building: string;
  floor: string;
  room: string;
  filedAt: string;
  updatedAt: string;
  assignedTechnician?: string;
  signedOffBy?: string;
  slaBreach?: boolean;
}
