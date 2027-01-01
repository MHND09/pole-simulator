import DOORS from '@pole/map/doors.json';
import { CHAT_SPOT_NAMES } from '@pole/content';
import { ARENA, CIRCLE, furnish, openRestaurants, withRestaurants, kioskAt, type Door, type Place, type Restaurant, type RestaurantFile, type SeatsFile, type Spot, BENCH_SPOTS, chairsOf, roomSeats } from '@pole/shared';
import type { Zone } from './render/zones.ts';

/* Every folder in /places is one building. They are found here by themselves: adding one never changes a shared file. How to: places/README.md */
const all = <M>(files: Record<string, M>) => new Map(Object.entries(files).map(([f, m]) => [f.split('/').slice(-3, -1).join('/'), m]));
const places = all(import.meta.glob<Place>('../../../places/*/*/place.json', { eager: true, import: 'default' }));
const fronts = all(import.meta.glob<any>('../../../places/*/*/door.{js,ts}', { eager: true, import: 'default' })); // any: they draw with Three.js r128, which has no types
const outsides = all(import.meta.glob<any>('../../../places/*/*/outside.{js,ts}', { eager: true, import: 'default' }));
const insides = all(import.meta.glob<any>('../../../places/*/*/inside.{js,ts}', { import: 'default' })); // loaded when somebody walks in

const nears = all(import.meta.glob<any>('../../../places/*/*/near.{js,ts}', { import: 'default' })); // loaded when somebody comes close

/** Every restaurant.json, all drawn and run by the same code. */
export const RESTAURANTS: Restaurant[] = openRestaurants([...all(import.meta.glob<RestaurantFile>('../../../places/*/*/restaurant.json', { eager: true, import: 'default' }))].map(([f, r]) => [f.split('/')[1], r]));

const byDoor = (m: Map<string, any>) => Object.fromEntries([...places].flatMap(([f, p]) => m.has(f) ? p.doors.map(k => [k, m.get(f)]) : []));
/** The doors, each with the room behind it. */
export const HOUSES: Door[] = withRestaurants(furnish(DOORS, places.values()), RESTAURANTS);
/** IDs match the server: campus benches, restaurant chairs, then indoor seats. */
export const SEATS: readonly Spot[] = [
  ...BENCH_SPOTS, ...chairsOf(RESTAURANTS),
  ...roomSeats(HOUSES, Object.values(import.meta.glob<SeatsFile>('../../../places/*/*/seats.json', { eager: true, import: 'default' }))),
];
export const DOOR_OF: Record<string, any> = byDoor(fronts);
/** door key -> loads the function that draws the inside. None: the hall that waits for the community. */
export const INSIDES: Record<string, () => Promise<any>> = { ...byDoor(insides), ...Object.fromEntries(RESTAURANTS.map(r => [r.key, () => import('./render/restaurant.ts').then(m => m.drawInside(r))])) };
export const OUTSIDES: any[] = [...outsides.values()];
/** What is only there for somebody close: at the main door, or where place.json says. */
export const NEARS: Zone[] = [...nears].map(([f, load]) => {
  const p = places.get(f)!, d = HOUSES.find(d => d.key == p.doors[0]), [x, z] = p.at ?? [d!.x, d!.z];
  return { name: p.name, x, z, load };
});

/** Where people can say they meet: in front of a building, or at one of the known spots. A building with several doors is several places: each is named after its neighbour. */
export interface Meeting { key: string; name: string; x: number; z: number }
export const MEETINGS: Meeting[] = (() => {
  const front = (d: Door, name: string): Meeting => ({ key: d.key, name, x: d.x + d.nx * 3, z: d.z + d.nz * 3 });
  const door = (k: string) => HOUSES.find(d => d.key == k)!, one = [...places.values()].filter(p => p.doors.length == 1).map(p => front(door(p.doors[0]), p.name)).sort((a, b) => a.name.localeCompare(b.name));
  const by = (d: Door) => one.reduce((a, b) => Math.hypot(a.x - d.x, a.z - d.z) < Math.hypot(b.x - d.x, b.z - d.z) ? a : b).name;
  const food = HOUSES.filter(d => d.name == 'Restaurant').map(d => front(d, `${d.name}, ${by(d)}`)).sort((a, b) => a.name.localeCompare(b.name)), k = kioskAt(HOUSES);
  return [{ key: 'wolf', name: CHAT_SPOT_NAMES.wolf, x: CIRCLE.x, z: CIRCLE.z + CIRCLE.r + 2 }, { key: 'arena', name: CHAT_SPOT_NAMES.arena, x: ARENA.gate.x, z: ARENA.gate.z + 1.5 }, { key: 'kiosk', name: CHAT_SPOT_NAMES.kiosk, x: k.x + Math.sin(k.ry) * 2.5, z: k.z + Math.cos(k.ry) * 2.5 }, ...one, ...food];
})();
