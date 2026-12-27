export interface CampusCircular {
  id: string;
  circularRef: string;
  title: string;
  summary: string;
  content: string;
  category: 'Academic' | 'Facility & Maintenance' | 'Research Grants' | 'Campus Life' | 'Faculty Senate';
  publishedAt: string;
  author: string;
  isUrgent?: boolean;
  pdfFileSize?: string;
  safetyProtocolLevel?: string;
  tags: string[];
}

export const mockCampusCirculars: CampusCircular[] = [
  {
    id: 'circ-01',
    circularRef: 'FAC-2025-SUB4',
    title: '[CRITICAL FACILITY NOTICE] High-Voltage Substation Transformer Maintenance – Engineering Block B & Microgrid Lab Wing',
    summary: 'Essential preventive grid maintenance, transformer oil dielectric testing, and auxiliary switchgear calibration cycle.',
    content: `All faculty, researchers, and students in Engineering Block B and Science Complex are advised that the Campus Facilities Directorate will execute scheduled high-voltage transformer maintenance.
    
Key Directives:
1. Cleanroom airlock pressurization systems will transition to dedicated uninterruptible UPS reserve battery arrays.
2. Heavy power loads, furnace heaters, and high-current RF amplifiers must be powered down prior to 23:00 hrs.
3. Building access corridors will be monitored by campus emergency safety marshals.
4. Emergency power generators will maintain all life safety lighting and fire suppression monitors.`,
    category: 'Facility & Maintenance',
    publishedAt: 'Today, 08:30 AM',
    author: 'Office of Campus Facilities & Energy Infrastructure',
    isUrgent: true,
    pdfFileSize: '1.4 MB',
    safetyProtocolLevel: 'Protocol Level 2',
    tags: ['Substation', 'High Voltage', 'Safety', 'Block B'],
  },
  {
    id: 'circ-02',
    circularRef: 'RES-NSF-2026-MG',
    title: 'Call for Proposals: FY2026 NSF Smart Microgrids & Distributed AI Infrastructure Grant',
    summary: 'Funding opportunities up to $2.5M for multidisciplinary campus cyber-physical research teams and edge sensor testbeds.',
    content: 'The University Office of Sponsored Research announces the opening of internal proposal reviews for the upcoming NSF Distributed Grid AI solicitation. Interdepartmental teams combining Computer Science, Electrical Engineering, and Civil Systems are prioritized.',
    category: 'Research Grants',
    publishedAt: 'Feb 20, 2025',
    author: 'Vice Provost for Research & Enterprise',
    pdfFileSize: '2.8 MB',
    tags: ['NSF', 'Grants', 'Research', 'AI'],
  },
  {
    id: 'circ-03',
    circularRef: 'EXAM-F25-01',
    title: 'End-Semester Examination Schedule & Proctoring Guidelines – Fall 2025',
    summary: 'Official timetable, room allocation matrices, digital proctoring terminals, and conflict reschedule procedures.',
    content: 'The Office of the University Registrar has finalized the examination schedule for Fall 2025. All final course assessments must adhere strictly to university honor council codes and geo-fenced seating registers.',
    category: 'Academic',
    publishedAt: 'Feb 19, 2025',
    author: 'Office of the University Registrar',
    pdfFileSize: '3.1 MB',
    tags: ['Examinations', 'Schedules', 'Academics'],
  },
  {
    id: 'circ-04',
    circularRef: 'NET-2025-W6',
    title: 'Campus Wi-Fi 6E Mesh Migration: Sub-Basement & Advanced Lab Testing Wing',
    summary: 'Installation of tri-band multi-gigabit access points providing ultra-low latency wireless connectivity for IoT sensors.',
    content: 'Campus Network Operations will deploy next-generation Wi-Fi 6E mesh access nodes across Science Complex basement research suites. Minimal downtime expected during 02:00 - 04:00 AM maintenance windows.',
    category: 'Facility & Maintenance',
    publishedAt: 'Feb 18, 2025',
    author: 'Directorate of Information Technology',
    pdfFileSize: '850 KB',
    tags: ['Wi-Fi 6E', 'IT Network', 'Hardware Upgrade'],
  },
  {
    id: 'circ-05',
    circularRef: 'SEN-AI-44',
    title: 'Faculty Senate Special Session: Revised AI Teaching & Assessment Standards',
    summary: 'Debate and voting on ethical integration of generative intelligence in graduate thesis evaluation frameworks.',
    content: 'A special plenary session of the Faculty Senate will convene in Central Auditorium to discuss syllabus guidelines regarding LLMs, automated code generation, and institutional intellectual property integrity.',
    category: 'Faculty Senate',
    publishedAt: 'Feb 16, 2025',
    author: 'Faculty Senate Steering Committee',
    pdfFileSize: '1.1 MB',
    tags: ['Faculty Senate', 'AI Standards', 'Curriculum'],
  },
  {
    id: 'circ-06',
    circularRef: 'LECT-2025-02',
    title: 'Annual Distinguished Lecture Series: Dr. Fei-Fei Li on Spatial Intelligence',
    summary: 'Keynote presentation on embodied AI agents, 3D world models, and spatial computing in university environments.',
    content: 'The Stanford Artificial Intelligence Laboratory welcomes university students and faculty to the 2025 Memorial Auditorium Keynote. Live streaming available across all department smart lecture halls.',
    category: 'Campus Life',
    publishedAt: 'Feb 14, 2025',
    author: 'AI Institute & Public Lectures Committee',
    pdfFileSize: '520 KB',
    tags: ['Lecture', 'Distinguished Speaker', 'AI'],
  },
];

export interface AcademicMilestone {
  date: string;
  title: string;
  description: string;
  status: 'upcoming' | 'in-progress' | 'completed';
}

export const mockMilestones: AcademicMilestone[] = [
  {
    date: 'March 01, 2025',
    title: 'Grade Submission Portal Opens',
    description: 'Faculty grade lock window begins for mid-term assessments.',
    status: 'upcoming',
  },
  {
    date: 'March 15, 2025',
    title: 'Internal Assessment Cutoff',
    description: 'Strict 23:59 deadline for coursework score submissions.',
    status: 'upcoming',
  },
  {
    date: 'March 22 – 29, 2025',
    title: 'Spring Research Recess',
    description: 'No scheduled lectures; laboratory facilities operating on holiday schedule.',
    status: 'upcoming',
  },
  {
    date: 'April 10, 2025',
    title: 'Graduate Thesis Defense Week',
    description: 'Departmental review panels convene in Gates Auditorium.',
    status: 'upcoming',
  },
];
