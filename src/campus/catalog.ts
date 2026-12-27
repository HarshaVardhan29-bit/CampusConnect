import { mockBuildings, mockCampusZones } from '../mock/navigationNodes';

export type Room = { id: string; floor: number; name: string; kind: string; slot: number };
export type Building = {
  code: string; name: string; short: string; type: string; icon: string;
  x: number; z: number; width: number; depth: number; floors: number; rooms: Room[];
  departments: string[]; occupancy: number; temperature: string; aqi: number; sensors: number;
  zone: string; hours: string; accessible: string;
};

// Schematic coordinates shared by the illustrated plan and the Three.js model.
const specs = [
  ['GATES','Gates Hall','Academic','school', 0, 0, 365, 128, 144, 82, 5, '07:00 – 22:00'],
  ['LIB','Green Library','Library','local_library', 1, 1, 144, 153, 118, 98, 4, '07:00 – 23:00'],
  ['ENG-B','Engineering B','Academic','precision_manufacturing', 2, 2, 597, 155, 150, 84, 4, '08:00 – 21:00'],
  ['LAB','Innovation Labs','Research','biotech', -1, 3, 142, 363, 128, 76, 3, '08:00 – 20:00'],
  ['ADMIN','Student Services','Services','account_balance', -1, 4, 365, 380, 138, 96, 3, '09:00 – 17:00'],
  ['REC','Sports Centre','Recreation','sports_tennis', -1, 5, 599, 357, 132, 100, 2, '06:00 – 22:00'],
] as const;

const rooms: Record<string, string[][]> = {
  GATES: [
    ['G-10|Lecture auditorium','G-12|CS reception'], ['101|Systems classroom','108|Data studio'],
    ['204|Teaching lab','220|Dr. Aris Thorne'], ['301|AI Supercomputing Lab','304|Prof. David R. Miller','310|Robotics Bay'],
    ['402|Graduate seminar','408|Faculty lounge']],
  LIB: [['L-01|Loans and returns','L-02|Cafe & Lounge'],['L-101|Media Production Pods','L-105|Digital archives'],
    ['L-201|Silent Study Halls','L-209|Group study'],['L-302|Research collections','L-310|Compute lab']],
  'ENG-B': [['B-01|Cleanroom','B-12|Electrical lab'],['B-101|Mechatronics Workshop','B-110|Lecture theatre'],
    ['B-204|Teaching lab','B-218|Dr. Katherine Vance','B-208|Precision lab'],
    ['B-301|Hardware Prototyping Lab','B-308|Prof. David Vance']],
  LAB: [['I-01|Visitor reception','I-04|Cleanroom'],['I-111|Innovation studio','I-120|Dr. Priya Rao'],['I-204|Microgrid lab','I-211|Project gallery']],
  ADMIN: [['A-01|Student help desk','A-05|Admissions'],['A-105|Registrar','A-111|Financial aid'],['A-202|Examinations','A-214|Careers office']],
  REC: [['R-01|Equipment desk','R-02|Indoor courts'],['R-105|Fitness studio','R-108|Activity room']],
};
export const buildings: Building[] = specs.map(([code, short, type, icon, i, index, x, z, width, depth, floors, hours]) => {
  const source = mockBuildings[i];
  const zone = mockCampusZones.find(s => s.code === ['ZONE B-12','ZONE A-04','','ZONE C-01','ZONE D-03',''][index]);
  return {
    code, name: source?.name ?? zone?.name ?? 'Campus Sports & Recreation Centre', short, type, icon,
    x, z, width, depth, floors: source?.totalFloors ?? floors, hours,
    departments: source?.departments ?? [['Research & Innovation'],['Student Affairs','Administration'],['Athletics']][index - 3],
    occupancy: zone?.occupancyPercent ?? (index === 2 ? 51 : 37),
    temperature: zone?.temperature ?? '23°C', aqi: zone?.airQualityAqi ?? 36, sensors: zone?.activeSensors ?? 58,
    zone: zone?.code.replace('ZONE ','') ?? (index === 2 ? 'B-04' : 'E-02'),
    accessible: ['South ramp','East entrance','West ramp','North ramp','North entrance','West entrance'][index] + ' · Lift to all levels',
    rooms: rooms[code].flatMap((level, floor) => level.map((entry, slot) => {
      const [id, name] = entry.split('|');
      const kind = /Prof\.|Dr\.|office/i.test(name) ? 'Office' : /lab|cleanroom|workshop|robotics/i.test(name) ? 'Lab'
        : /classroom|auditorium|lecture|seminar/i.test(name) ? 'Lecture hall' : 'Facility';
      return { id, floor, name, kind, slot };
    })),
  };
});
export const byCode = (code: string | null) => buildings.find(b => b.code === code) ?? buildings[0];
export const level = (n: number) => n === 0 ? 'Ground' : 'Level ' + n;
export const roomLabel = (r: Room) => r.id + ' · ' + r.name;
export function match(query: string, fields: string[]) {
  const haystack = fields.join(' ').toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).every(word => haystack.includes(word));
}
export const roomFields = (r: Room) => ['Room', r.id, r.name, r.kind, level(r.floor)];
export const routeTo = (b: Building, room?: Room) =>
  '/navigation/live?building=' + b.code + (room ? '&to=' + encodeURIComponent(room.id) : '');
