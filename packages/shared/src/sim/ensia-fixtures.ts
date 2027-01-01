import { roomAt, roomCentre, type Door, type Inside } from './rooms.ts';
import { BODY } from './walk.ts';
import type { Body } from './world.ts';

export const ENSIA_FIXTURE_IDS = ['td', 'lab', 'amphi'] as const;
export type EnsiaFixtureId = typeof ENSIA_FIXTURE_IDS[number];
export interface EnsiaFixture { kind: 'door' | 'light'; id: EnsiaFixtureId }
export interface EnsiaFixtureState {
  doors: Record<EnsiaFixtureId, boolean>;
  lights: Record<EnsiaFixtureId, boolean>;
}

interface Fixture {
  axis: 'x' | 'z';
  solid: Inside['solids'][number];
  switches: readonly [Body, Body];
}

// The three four-unit openings in the school layout. The switches are mounted
// on the adjoining partition, one on each face, and control the same circuit.
export const ENSIA_FIXTURES: Record<EnsiaFixtureId, Fixture> = {
  td: { axis: 'z', solid: [11, 5, .24, 4, 3.9], switches: [{ x: 10.8, z: 2.6 }, { x: 11.2, z: 2.6 }] },
  lab: { axis: 'x', solid: [-23, -2, 4, .24, 3.9], switches: [{ x: -20.6, z: -2.2 }, { x: -20.6, z: -1.8 }] },
  amphi: { axis: 'x', solid: [0, -24, 4, .24, 3.9], switches: [{ x: 2.4, z: -24.2 }, { x: 2.4, z: -23.8 }] },
};

export const createEnsiaFixtureState = (): EnsiaFixtureState => ({
  doors: { td: false, lab: false, amphi: false },
  lights: { td: true, lab: true, amphi: true },
});

const DOOR_SOLIDS = ENSIA_FIXTURE_IDS.map(id => ENSIA_FIXTURES[id].solid);
const DOOR_REACH = 2.7, SWITCH_REACH = 1.65;

export function inEnsia(doors: readonly Door[], at: Body): boolean {
  const door = doors[roomAt(at.x, at.z)];
  return door?.key === 'ai' && !!door.room;
}

/** The supplied room belongs to one simulation. Its static solids are preserved. */
export function applyEnsiaDoorSolids(doors: readonly Door[], state: EnsiaFixtureState): void {
  const room = doors.find(door => door.key === 'ai')?.room;
  if (!room) return;
  room.solids = [
    ...room.solids.filter(solid => !DOOR_SOLIDS.includes(solid)),
    ...ENSIA_FIXTURE_IDS.filter(id => !state.doors[id]).map(id => ENSIA_FIXTURES[id].solid),
  ];
}

function localAt(at: Body): Body {
  const centre = roomCentre(roomAt(at.x, at.z));
  return { x: at.x - centre.x, z: at.z - centre.z };
}

function fixtureDistance({ x, z }: Body, { kind, id }: EnsiaFixture): number {
  const { axis, solid: [cx, cz, w, d], switches } = ENSIA_FIXTURES[id];
  const along = axis === 'x' ? x - cx : z - cz;
  const across = axis === 'x' ? z - cz : x - cx;
  if (kind === 'door') {
    const distance = Math.hypot(along, across);
    return Math.abs(along) <= (axis === 'x' ? w : d) / 2 && distance <= DOOR_REACH ? distance : Infinity;
  }
  const plate = switches[across < 0 ? 0 : 1];
  const distance = Math.hypot(x - plate.x, z - plate.z);
  return distance <= SWITCH_REACH ? distance : Infinity;
}

export function ensiaFixtureNear(doors: readonly Door[], at: Body): EnsiaFixture | undefined {
  if (!inEnsia(doors, at)) return;
  const local = localAt(at);
  let best: EnsiaFixture | undefined, nearest = Infinity;
  for (const id of ENSIA_FIXTURE_IDS) {
    for (const kind of ['door', 'light'] as const) {
      const target = { kind, id }, distance = fixtureDistance(local, target);
      if (distance < nearest) { best = target; nearest = distance; }
    }
  }
  return best;
}

/** Validate against the same reach and collision boxes used by the client. */
export function toggleEnsiaFixture(doors: readonly Door[], state: EnsiaFixtureState, at: Body, target: EnsiaFixture, occupants: Iterable<Body>): boolean {
  if (!inEnsia(doors, at) || !Number.isFinite(fixtureDistance(localAt(at), target))) return false;
  const { id, kind } = target;
  if (kind === 'light') {
    state.lights[id] = !state.lights[id];
    return true;
  }
  if (state.doors[id]) {
    const [x, z, w, d] = ENSIA_FIXTURES[id].solid;
    const centre = roomCentre(roomAt(at.x, at.z));
    const overlaps = (body: Body) => Math.abs(body.x - (centre.x + x)) < w / 2 + BODY
      && Math.abs(body.z - (centre.z + z)) < d / 2 + BODY;
    if (overlaps(at)) return false;
    for (const body of occupants) if (overlaps(body)) return false;
  }
  state.doors[id] = !state.doors[id];
  return true;
}
