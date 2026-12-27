import { demoStore } from './session';
export type Reservation = { space:string; date:string; slot:string; equipment:string[] };
export const reservations=demoStore<Reservation[]>('reservations',[]);
export function reserve(request:Reservation) {
  if (!request.space || !request.date || !request.slot) return 'Choose a space, date and time.';
  if (reservations.get().some(r => r.space === request.space && r.date===request.date && r.slot===request.slot))
    return 'This time is already reserved in the demo.';
  reservations.set(list=>[request,...list]);
  return '';
}
