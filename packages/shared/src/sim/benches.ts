import type { Body, Solid } from './world.ts';
import { roomCentre, type Door, type Inside } from './rooms.ts';
import { BODY } from './walk.ts';

/** One place to sit. `back` stands behind the seat, away from a restaurant table. */
export interface Spot extends Body {
  ry: number;
  back?: true;
  /** Adjustment to the bench pose in character model units. */
  lift?: number;
  /** An indoor seat's clear place to stand and approach from. */
  stand?: Body & { clearFrom(body: Body): boolean };
}
/** Length and depth of a wooden bench. They stand in two straight rows, one on each side of the rectangle with the palm trees, facing each other. */
export const BENCH = { w: 4.2, d: 1.1 };
/** From the middle of one bench to the next: 3 units free in between. */
const APART = BENCH.w + 3, MIDDLE = -20, PEOPLE = 3, ELBOWS = 1.3;
/** The second row stands between the palm trees and the Loup-Garou circle. */
const ROWS = [{ z: -86.4, ry: 0 }, { z: -62.5, ry: Math.PI }];
export const BENCHES: readonly Spot[] = ROWS.flatMap(r => [-1, 0, 1].map(i => ({ x: MIDDLE + i * APART, ...r })));
const WOODEN = BENCHES.flatMap(b => Array.from({ length: PEOPLE }, (_, i) => ({ ...b, x: b.x + (i - (PEOPLE - 1) / 2) * ELBOWS })));

/** The eight oval gardens: x and z of the middle in metres, and their turn. */
export const GARDENS: readonly (readonly [number, number, number])[] = [[-115, -193, .55], [-75, -208, -1.25], [-37, -222, .95], [8, -220, -.6], [-104, -78, -.6], [-64, -72, 1.05], [-25, -66, -1.1], [18, -75, .5]];
/** Each garden has two curved benches facing each other: a piece of an ellipse from one angle to another, moved sideways. Metres. */
export const CURVES = [{ from: 3.85, to: 5.6, off: 5 }, { from: .7, to: 2.45, off: -5 }] as const;
/** Across a curved bench, metres from its line, outwards: the front edge of the seat, the back rest, the outside. */
export const ACROSS = { front: -1.5, back: .1, out: .8 };
const LONG = 18, SHORT = 13;
/** A point of a curved bench, in units. t: angle along it, w: metres across it. */
export function onCurve([x, z, turn]: (typeof GARDENS)[number], { off }: (typeof CURVES)[number], t: number, w: number): [number, number] {
  const u = Math.cos(t) * (LONG + w), v = off + Math.sin(t) * (SHORT + w), c = Math.cos(turn), s = Math.sin(turn);
  return [(x + u * c - v * s) / 2, (z + u * s + v * c) / 2];
}
/** People on a curved bench, and the line they sit on: their back just touches the back rest. */
const IN_CURVE = 8, LINE = -.7;
const CURVED = GARDENS.flatMap(g => CURVES.flatMap(c => {
  // the angle does not grow evenly with the way along an ellipse, so measure the way
  const N = 200, P = Array.from({ length: N + 1 }, (_, i) => onCurve(g, c, c.from + (c.to - c.from) * i / N, LINE)), way = [0];
  for (let i = 1; i <= N; i++) way.push(way[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return Array.from({ length: IN_CURVE }, (_, k): Spot => {
    const i = Math.max(1, way.findIndex(d => d >= way[N] * (k + .5) / IN_CURVE)), [x, z] = P[i], [x0, z0] = P[i - 1];
    return { x, z, ry: Math.atan2(z0 - z, x - x0) }; // square to the bench, into the garden
  });
}));
/** The campus benches occupy the first seat IDs sent by the server. */
export const BENCH_SPOTS: readonly Spot[] = [...WOODEN, ...CURVED];
export const BENCH_REACH = 1.9;
const FRONT = 1.2;

export interface SeatsFile {
  door: string;
  /** Positions are room-local. Facing is in degrees, clockwise from south. */
  seats: readonly (readonly [x: number, z: number, facing: number, lift: number, standX: number, standZ: number])[];
}

/** Does the line miss the interior of the box, expanded by r? */
function clearOf(from: Body, to: Body, [x, z, w, d]: Inside['solids'][number], r = 0): boolean {
  let enter = 0, leave = 1;
  for (const [a, b, half] of [[from.x - x, to.x - x, w / 2 + r], [from.z - z, to.z - z, d / 2 + r]]) {
    const way = b - a;
    if (way === 0) {
      if (Math.abs(a) >= half) return true;
      continue;
    }
    const lo = (-half - a) / way, hi = (half - a) / way;
    enter = Math.max(enter, Math.min(lo, hi));
    leave = Math.min(leave, Math.max(lo, hi));
    if (enter >= leave) return true;
  }
  return false;
}

/** Load indoor seats in door order so the client and server assign the same IDs. */
export function roomSeats(doors: readonly Door[], files: Iterable<SeatsFile>): Spot[] {
  const byRoom = new Map<number, Spot[]>();
  for (const file of files) {
    const i = doors.findIndex(d => d.key === file.door), room = doors[i]?.room;
    if (!room || byRoom.has(i)) throw new Error(`Seats for ${file.door}: expected one file for a furnished room`);
    const centre = roomCentre(i);
    const spots = file.seats.map((row, n): Spot => {
      if (row.length !== 6 || !row.every(Number.isFinite)) throw new Error(`Seat ${n + 1} in ${file.door}: expected [x, z, facing, lift, standX, standZ]`);
      const [x, z, facing, lift, standX, standZ] = row;
      const seat = { x, z }, at = { x: standX, z: standZ };
      const obstructed = room.solids.some(s => !clearOf(at, at, s, BODY) ||
        (clearOf(seat, seat, s) && !clearOf(seat, at, s)));
      if (Math.abs(x) >= room.w / 2 || Math.abs(z) >= room.d / 2 ||
          Math.abs(standX) >= room.w / 2 - BODY || Math.abs(standZ) >= room.d / 2 - BODY ||
          Math.hypot(x - standX, z - standZ) >= BENCH_REACH || obstructed) {
        throw new Error(`Seat ${n + 1} in ${file.door}: stand within reach on clear floor`);
      }
      return {
        x: centre.x + x, z: centre.z + z, ry: facing * Math.PI / 180, lift,
        stand: {
          x: centre.x + standX, z: centre.z + standZ,
          clearFrom: b => {
            const local = { x: b.x - centre.x, z: b.z - centre.z };
            return room.solids.every(s => clearOf(local, at, s));
          },
        },
      };
    });
    byRoom.set(i, spots);
  }
  return doors.flatMap((_, i) => byRoom.get(i) ?? []);
}

/** The wooden ones only: the curved ones are in solids.json with the rest of the square. */
export const benchSolids = (): Solid[] => BENCHES.map(({ x, z }) => ({ low: 1, x, z, w: BENCH.w, d: BENCH.d, x0: x - BENCH.w / 2, x1: x + BENCH.w / 2, z0: z - BENCH.d / 2, z1: z + BENCH.d / 2 }));

/** The nearest place in reach where nobody sits, -1 for none. */
export function freeSpot(b: Body, taken: Iterable<number>, reach = BENCH_REACH, spots: readonly Spot[] = BENCH_SPOTS): number {
  const no = new Set(taken);
  let best = -1, near = reach;
  spots.forEach((c, i) => {
    if (no.has(i)) return;
    const d = Math.hypot(c.x - b.x, c.z - b.z);
    if (d >= reach) return;
    const stand = c.stand, approach = stand ? Math.hypot(stand.x - b.x, stand.z - b.z) : d;
    if (approach < near && (!stand || stand.clearFrom(b))) { near = approach; best = i; }
  });
  return best;
}

/** Where you stand after getting up. */
export const beforeBench = (c: Spot): Spot => {
  if (c.stand) return { x: c.stand.x, z: c.stand.z, ry: c.ry };
  const d = c.back ? -FRONT : FRONT;
  return { x: c.x + Math.sin(c.ry) * d, z: c.z + Math.cos(c.ry) * d, ry: c.ry };
};
