import { roomAt, roomCentre, type Door } from './rooms.ts';

/** The three dispensers share one interaction area in front of the entrance alcove. */
export function atWaterMachine(doors: readonly Door[], body: { x: number; z: number }) {
  const i = roomAt(body.x, body.z);
  if (doors[i]?.key !== 'ai') return false;
  const centre = roomCentre(i), x = body.x - centre.x;
  return x > -9.65 && x < -7.25 && Math.abs(body.z - centre.z - 28.25) < 2.25;
}
