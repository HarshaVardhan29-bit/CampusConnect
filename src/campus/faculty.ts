import { mockFaculty } from '../mock/faculty';
import { byCode } from './catalog';
import { demoStore, profiles } from '../demo/session';

const staff = [
  ...mockFaculty,
  {
    id:'fac-04', name:'Dr. Priya Rao', department:'Research & Innovation', title:'Assistant Professor of Energy Systems',
    email:'p.rao@university.edu', consultationHours:'Wed & Fri · 11:00 AM – 12:00 PM', avatarInitials:'PR',
    isAvailableToday:true, researchInterests:['Microgrids','Battery storage','Renewables'],
  },
  {
    id:'fac-05', name:'Prof. David Vance', department:'Electrical Engineering', title:'Doctoral Research Director',
    email:'d.vance@university.edu', consultationHours:'Tue & Thu · 10:00 AM – 12:00 PM', avatarInitials:'DV',
    isAvailableToday:true, researchInterests:['Cleanroom instrumentation','Power systems','Microelectronics'],
  },
];
const locations = [
  ['GATES','304','Professor','PhD · Computer Science'],
  ['ENG-B','B-218','Associate Professor','PhD · Electrical Engineering'],
  ['GATES','220','Senior Lecturer','PhD · Human–Computer Interaction'],
  ['LAB','I-120','Assistant Professor','PhD · Energy Systems'],
  ['ENG-B','B-308','Director','PhD · Electronics and Communication Engineering'],
];
export const facultySettings = demoStore('facultyDetails', {
  consultationHours:staff[4].consultationHours, interests:staff[4].researchInterests.join(', '),
  isAvailableToday:true, bio:'I supervise doctoral projects on instrumentation and energy systems.',
  showHours:true,
});
export function useFaculty() {
  const { faculty } = profiles.use();
  const edit = facultySettings.use();
  return staff.map((person,i) => {
    const [code, roomId, designation, degree] = locations[i];
    const building = byCode(code);
    const room = building.rooms.find(r=>r.id===roomId)!;
    const own = person.id === 'fac-05';
    const name = own ? faculty.name : person.name;
    const initials = name.replace(/^(Prof|Dr)\. /,'').split(/\s+/).map(part=>part[0]).join('');
    return { ...person, building, room, designation, degree, name,
      initials: initials.length>2 ? initials[0]+initials[initials.length-1] : initials,
      ...(own ? {
        title: faculty.subtitle,
        consultationHours:edit.showHours ? edit.consultationHours : 'Contact faculty for hours',
        isAvailableToday:edit.isAvailableToday,
        researchInterests: edit.interests.split(',').map(v=>v.trim()).filter(Boolean),
      } : {}),
      bio:own ? edit.bio : '',
    };
  });
}
