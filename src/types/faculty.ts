export interface FacultyMember {
  id: string;
  name: string;
  title: string;
  department: string;
  email: string;
  office: string;
  building: string;
  consultationHours: string;
  researchInterests: string[];
  isAvailableToday: boolean;
  avatarInitials: string;
}

export interface UniversityAnnouncement {
  id: string;
  title: string;
  content: string;
  category: 'Urgent Alert' | 'Maintenance' | 'Academic' | 'Campus Life';
  publishedAt: string;
  author: string;
  pinned?: boolean;
}
