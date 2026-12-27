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
