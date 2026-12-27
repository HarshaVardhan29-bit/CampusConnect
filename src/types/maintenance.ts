export type SquadType = 'Electrical' | 'HVAC' | 'Plumbing' | 'IT' | 'Carpentry' | 'General';
export type TechnicianStatus = 'Available' | 'On Duty' | 'Busy' | 'Break';
export type WorkOrderPriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type WorkOrderStatus = 'Pending' | 'Accepted' | 'In Progress' | 'Resolved' | 'Rejected';

export interface Technician {
  id: string;
  name: string;
  employeeId: string;
  roleTitle: string;
  squad: SquadType;
  status: TechnicianStatus;
  activeTickets: number;
  completedToday: number;
  initials: string;
  phoneExt: string;
  rating?: number;
}

export interface WorkOrderChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface MaintenanceWorkOrder {
  id: string;
  ticketId: string;
  title: string;
  description: string;
  category: string;
  location: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  reportedBy: string;
  reportedAt: string;
  slaRemaining?: string;
  timeRemainingSeconds?: number;
  assignedTo?: string;
  progressPercent?: number;
  checklist?: WorkOrderChecklistItem[];
  equipmentTag?: string;
}

export interface DepartmentHealth {
  department: string;
  slaRate: string;
  active: number;
  pending: number;
  resolved: number;
  icon: string;
  color: string;
}
