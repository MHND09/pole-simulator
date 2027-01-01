import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { roadLines, worldData, type Places } from '@pole/map';
import { BENCH_SPOTS, LIMITS, chairsOf, createRoads, createWorld, furnish, openRestaurants, restaurantSolids, roomSeats, withRestaurants, type Place, type RestaurantFile, type SeatsFile, type Spot } from '@pole/shared';
import { applyEnsiaDoorSolids, createEnsiaFixtureState, inEnsia, keepInRoom, type World } from '@pole/shared';

const read = (n: string) => JSON.parse(readFileSync(new URL(import.meta.resolve(`@pole/map/${n}.json`)), 'utf8'));
export const places: Places = read('places');
/** Every folder in /places is one building, see places/README.md */
const PLACES = new URL('../../../places/', import.meta.url);
const folders = readdirSync(PLACES, { withFileTypes: true }).filter(c => c.isDirectory()).flatMap(c => readdirSync(new URL(c.name, PLACES)).map(p => ({ name: p, at: new URL(`${c.name}/${p}/`, PLACES) })));
const all = <F>(file: string) => folders.flatMap(({ name, at }) => { const f = new URL(file, at); return existsSync(f) ? [[name, JSON.parse(readFileSync(f, 'utf8')) as F] as const] : []; });
export const restaurants = openRestaurants(all<RestaurantFile>('restaurant.json'));
export const doors = withRestaurants(furnish(read('doors'), all<Place>('place.json').map(([, p]) => p)), restaurants);
/** IDs match the client: campus benches, restaurant chairs, then indoor seats. */
export const seats: readonly Spot[] = [
  ...BENCH_SPOTS, ...chairsOf(restaurants),
  ...roomSeats(doors, all<SeatsFile>('seats.json').map(([, file]) => file)),
];
const campus = read('campus');
export const world = createWorld(worldData(campus, read('town').h, read('solids'), restaurantSolids(restaurants)), doors);
export const roads = createRoads(world, roadLines(campus), LIMITS);

/** Each campus has its own ENSIA fixtures and shares the static map index. */
export function createCampusRoomWorld() {
  const fixtures = createEnsiaFixtureState();
  const roomDoors = doors.map(door => door.key === 'ai' && door.room ? { ...door, room: { ...door.room } } : door);
  applyEnsiaDoorSolids(roomDoors, fixtures);
  const roomWorld: World = {
    ...world,
    bump(body, radius, feet) {
      if (inEnsia(roomDoors, body)) keepInRoom(body, radius, roomDoors);
      else world.bump(body, radius, feet);
    },
  };
  return { doors: roomDoors, fixtures, world: roomWorld };
}
