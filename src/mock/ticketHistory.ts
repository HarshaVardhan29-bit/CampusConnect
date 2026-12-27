export interface StudentComplaint {
  id: string;
  ticketId: string;
  title: string;
  description: string;
  category: string;
  location: string;
  nodeTag: string;
  status: 'Pending Triage' | 'In Progress' | 'Resolved' | 'Scheduled' | 'Escalated';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  filedAt: string;
  eta?: string;
  assignedTechnician?: {
    name: string;
    role: string;
    avatarInitials: string;
    phoneExt: string;
    rating: number;
  };
  timeline: {
    step: string;
    time: string;
    done: boolean;
    active?: boolean;
  }[];
  attachments?: string[];
}

export const initialComplaints: StudentComplaint[] = [
  {
    id: 'c-1',
    ticketId: '#CMP-1024',
    title: 'Ceiling Fan & Speed Regulator Not Working',
    description: 'Noticeable electrical arcing and buzzing odor when rotary knob is moved past speed 3. Blades unresponsive on speed 1 and 2.',
    category: 'Electrical',
    location: 'Engineering Block B · 2nd Floor · Room B-204',
    nodeTag: '2D Floorprint Telemetry • Node B2-204',
    status: 'In Progress',
    priority: 'High',
    filedAt: 'Today, 09:30 AM',
    eta: 'Today 02:00 PM',
    assignedTechnician: {
      name: 'Marcus Campbell',
      role: 'Senior Electrical Specialist',
      avatarInitials: 'MC',
      phoneExt: '4409',
      rating: 4.9,
    },
    timeline: [
      { step: 'Complaint Logged & Geo-Tagged', time: '09:30 AM', done: true },
      { step: 'Automated Rule Engine Triage', time: '09:34 AM', done: true },
      { step: 'Technician Handshake & Dispatch', time: '09:50 AM', done: true },
      { step: 'On-Site Diagnostic & Part Replacement', time: '11:15 AM', done: true, active: true },
      { step: 'Student Verification & Closure Signoff', time: 'Pending completion', done: false },
    ],
    attachments: ['toggled_switch_b204.jpg', 'regulator_burn_mark.png'],
  },
  {
    id: 'c-2',
    ticketId: '#CMP-1025',
    title: 'Laser Projector HDMI Signal Drop',
    description: 'Auditorium teaching lectern drops digital video handshake every 8-10 minutes during presentations.',
    category: 'Classroom Equipment',
    location: 'Gates Hall · Ground Floor · Room 301',
    nodeTag: 'Node G3-01 · Gates Hall',
    status: 'Pending Triage',
    priority: 'Medium',
    filedAt: 'Today, 11:15 AM',
    timeline: [
      { step: 'Complaint Logged & Geo-Tagged', time: '11:15 AM', done: true },
      { step: 'Awaiting Automated Dispatch', time: 'In Queue', done: false, active: true },
    ],
    attachments: ['hdmi_port_bent.jpg'],
  },
  {
    id: 'c-3',
    ticketId: '#CMP-1026',
    title: 'Water Pipe Leakage Under Washbasin',
    description: 'High pressure joint leakage creating steady puddle near entry doorway.',
    category: 'Plumbing',
    location: 'Science Complex · 2nd Floor · North Restroom',
    nodeTag: 'Node SC-202 · Plumbing Riser',
    status: 'In Progress',
    priority: 'Critical',
    filedAt: 'Today, 08:20 AM',
    eta: '12:30 PM',
    assignedTechnician: {
      name: "David O'Connor",
      role: 'Lead Plumber',
      avatarInitials: 'DO',
      phoneExt: '4110',
      rating: 4.95,
    },
    timeline: [
      { step: 'Complaint Logged & Geo-Tagged', time: '08:20 AM', done: true },
      { step: 'Emergency Triage & Valve Shutoff Alert', time: '08:24 AM', done: true },
      { step: 'Plumber On-Site Repiping', time: '08:50 AM', done: true, active: true },
      { step: 'System Pressure Re-test', time: 'Scheduled', done: false },
    ],
  },
  {
    id: 'c-4',
    ticketId: '#CMP-1021',
    title: 'Central AC Thermostat Unresponsive',
    description: 'Thermostat digital display locked at 27.5°C; study room ambient temperature uncomfortably warm.',
    category: 'HVAC & Climate',
    location: 'Central Library · 2nd Floor · Study Hall West',
    nodeTag: 'Node CL-208 · HVAC Zone 4',
    status: 'Scheduled',
    priority: 'Low',
    filedAt: 'Yesterday, 03:45 PM',
    timeline: [
      { step: 'Complaint Logged', time: 'Yesterday', done: true },
      { step: 'Scheduled for Night Calibration', time: 'Tonight', done: false, active: true },
    ],
  },
  {
    id: 'c-5',
    ticketId: '#CMP-1018',
    title: 'Personal Gaming Console Wi-Fi Registration',
    description: 'Requesting MAC address bypass registration for PlayStation 5 on Campus IoT Subnet.',
    category: 'IT & Network',
    location: 'Hostel Block 3 · 1st Floor · Room 104',
    nodeTag: 'Hostel Mesh VLAN 12',
    status: 'Resolved',
    priority: 'Low',
    filedAt: 'Feb 18, 2025',
    timeline: [
      { step: 'Complaint Logged', time: 'Feb 18', done: true },
      { step: 'MAC Address Whitelisted', time: 'Feb 18', done: true },
      { step: 'Ticket Verified & Closed', time: 'Feb 18', done: true },
    ],
  },
];

export interface FacultyServiceTicket {
  id: string;
  ticketId: string;
  title: string;
  description: string;
  category: string;
  location: string;
  status: 'In Progress' | 'Pending Triage' | 'Resolved' | 'Scheduled' | 'Escalated';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  filedAt: string;
  slaRemaining?: string;
  technician?: {
    name: string;
    role: string;
    avatarInitials: string;
    phoneExt: string;
  };
  technicalDiagnostics?: string;
  labAccessNote?: string;
}

export const facultyTicketsList: FacultyServiceTicket[] = [
  {
    id: 'ft-1',
    ticketId: '#CMP-1028',
    title: 'Main Sub-Panel 60A Circuit Breaker Tripping Under Load Tests',
    description: 'Main breaker trips periodically when 4 kW RF amplifier and cooling compressor cycle simultaneously. Server Rack 4 redundant PSU on battery backup.',
    category: 'Electrical & Power Systems',
    location: 'Science Complex · Basement · Room B-12',
    status: 'In Progress',
    priority: 'Critical',
    filedAt: 'Today, 09:15 AM',
    slaRemaining: '12m 45s Remaining',
    technician: {
      name: 'Marcus Campbell',
      role: 'Lead Electrical Technician',
      avatarInitials: 'MC',
      phoneExt: '4409',
    },
    technicalDiagnostics: 'PDU Phase A: 38.2A, Phase B: 41.5A. Trip point: 60A Thermal curve C. Recommendation: rebalance rack phases.',
    labAccessNote: 'Door keycard access granted to Zone B technician master pass. Contact Prof. Vance for cleanroom airlock entry.',
  },
  {
    id: 'ft-2',
    ticketId: '#CMP-1031',
    title: 'Ceiling Fan Regulator Sparking & Burning Odor',
    description: 'Noticeable electrical arcing when knob is rotated past speed 3. Immediate replacement needed before 11:30 AM lecture.',
    category: 'Classroom Infrastructure',
    location: 'Gates Hall · Ground Floor · Room 301',
    status: 'Pending Triage',
    priority: 'High',
    filedAt: 'Today, 10:30 AM',
    slaRemaining: '18m Remaining',
    technician: {
      name: 'Rajesh Kumar',
      role: 'Senior Electrician',
      avatarInitials: 'RK',
      phoneExt: '4402',
    },
    technicalDiagnostics: 'Visual carbon buildup on faceplate contacts. Isolated at sub-distribution board 1A.',
  },
  {
    id: 'ft-3',
    ticketId: '#CMP-1020',
    title: 'Network Switch Drop in Graduate Research Lab',
    description: 'Port cluster 12-16 intermittent ping drops and packet loss on VLAN 4 research mesh subnet.',
    category: 'IT & Fiber Network',
    location: 'ECE Hub · 4th Floor · Suite 402',
    status: 'In Progress',
    priority: 'Medium',
    filedAt: 'Yesterday, 04:20 PM',
    slaRemaining: '45m Remaining',
    technician: {
      name: 'Elena Rostova',
      role: 'Network Mesh Specialist',
      avatarInitials: 'ER',
      phoneExt: '4230',
    },
    technicalDiagnostics: 'SFP+ transceiver optical link RX signal at -14dBm. Fiber patch cord replacement scheduled.',
  },
  {
    id: 'ft-4',
    ticketId: '#CMP-1015',
    title: '4K Laser Projector Color Separation & Lens Calibration',
    description: 'Overhead auditorium laser projector displaying chromatic aberration on right edge of projection surface.',
    category: 'Classroom AV Systems',
    location: 'Lecture Hall 1 · Ground Floor',
    status: 'Resolved',
    priority: 'Low',
    filedAt: 'Feb 18, 2025',
    technician: {
      name: 'Rajesh Kumar',
      role: 'Senior Electrician',
      avatarInitials: 'RK',
      phoneExt: '4402',
    },
    technicalDiagnostics: 'Optical prism realigned and firmware calibrated. Signoff completed by Dr. Miller.',
  },
  {
    id: 'ft-5',
    ticketId: '#CMP-0994',
    title: 'Request for Custom Ergonomic Standing Desk Replacement',
    description: 'Hydraulic lift motor failed on faculty office workstation 402-A.',
    category: 'Department Furniture',
    location: 'ECE Hub · Suite 402',
    status: 'Resolved',
    priority: 'Low',
    filedAt: 'Feb 10, 2025',
    technicalDiagnostics: 'Replaced motorized control unit with digital preset memory controller.',
  },
];

