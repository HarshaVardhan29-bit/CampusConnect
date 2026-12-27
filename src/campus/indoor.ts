import type { Building, Room } from './catalog';
import { level, roomLabel } from './catalog';

export interface Point { x: number; y: number; floor: number }
export interface Step extends Point { instruction: string; icon: string; meters: number }
export function door(room: Room): Point {
  return { floor: room.floor, x: [146, 486, 326][room.slot], y: room.slot === 2 ? 242 : 126 };
}
export const entrance: Point = { x: 72, y: 310, floor: 0 };
export function planRoute(b: Building, fromId: string, to: Room, accessible: boolean) {
  const from = b.rooms.find(r => r.id === fromId);
  const start = from ? door(from) : entrance;
  const end = door(to);
  const steps: Step[] = [];
  function add(p: Point, instruction: string, icon: string) {
    const prev = steps[steps.length - 1];
    const meters = prev ? Math.round(Math.hypot(p.x - prev.x, p.y - prev.y) / 5 + Math.abs(p.floor - prev.floor) * 4) : 0;
    if (!prev || meters) steps.push({ ...p, instruction, icon, meters });
  }
  add(start, from ? 'Start at ' + roomLabel(from) : 'Start at the main entrance', 'my_location');
  if (from === to || from?.id === to.id) return steps;
  add({ ...start, y: 184 }, 'Enter the main corridor', 'straight');
  if (start.floor !== end.floor) {
    const x = accessible ? 566 : 235;
    const via = accessible ? 'lift' : 'stairs';
    add({ x, y: 184, floor: start.floor }, 'Follow the corridor to the ' + via, x > start.x ? 'east' : 'west');
    add({ x, y: 184, floor: end.floor }, 'Take the ' + via + ' to ' + level(end.floor), accessible ? 'elevator' : 'stairs');
  }
  const right = end.x > steps[steps.length - 1].x;
  add({ ...end, y: 184 }, 'Continue ' + (right ? 'east' : 'west') + ' to room ' + to.id, right ? 'east' : 'west');
  add(end, 'Arrive at ' + roomLabel(to), 'flag');
  return steps;
}

// Only this adapter advances the marker. No GPS, beacon, NFC or permission APIs are used.
export interface PositionSource {
  subscribe(route: Step[], start: number, onPosition: (step: number) => void): () => void;
}
export const simulator: PositionSource = {
  subscribe(route, start, onPosition) {
    let i = start;
    const timer = window.setInterval(() => {
      if (i < route.length - 1) onPosition(++i);
      if (i >= route.length - 1) window.clearInterval(timer);
    }, 3000);
    return () => window.clearInterval(timer);
  },
};
