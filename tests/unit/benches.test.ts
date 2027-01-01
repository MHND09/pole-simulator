import { expect, it } from 'vitest';
import { SEATS } from '../../apps/client/src/places.ts';
import { doors, restaurants, seats, world as w } from '../../apps/server/src/world.ts';
import { BENCH, BENCHES, BODY, BENCH_SPOTS, BENCH_REACH, CIRCLE, CURVES, GARDENS, STEP, beforeBench, chairsOf, createService, freeSpot, inP, roomAt, roomCentre, roomSeats, walk } from '../../packages/shared/src/index.ts';

const WOODEN = BENCH_SPOTS.slice(0, BENCHES.length * 3), CURVED = BENCH_SPOTS.slice(WOODEN.length);

it('the benches stand in straight rows on flat, free ground, clear of the circle', () => {
  for (const a of BENCHES) for (const b of BENCHES) if (a != b) expect(a.z == b.z ? Math.abs(a.x - b.x) - BENCH.w : Math.abs(a.z - b.z) - BENCH.d).toBeGreaterThan(2.5); // room to walk between them
  for (const c of WOODEN) {
    expect(Math.abs(w.height(c.x, c.z) - w.height(BENCH_SPOTS[0].x, BENCH_SPOTS[0].z))).toBeLessThan(0.05);
    expect(w.near(c.x, c.z).filter(o => o.x0 < c.x + 0.5 && o.x1 > c.x - 0.5 && o.z0 < c.z + 0.5 && o.z1 > c.z - 0.5).length).toBe(1); // itself
    expect(Math.hypot(c.x - CIRCLE.x, c.z - CIRCLE.z)).toBeGreaterThan(CIRCLE.r + 4.5); // whoever gives up a seat there stands up to 3.4 outside
  }
  // the palm trees are between z -79 and -65: every bench is outside and looks at them
  for (const b of BENCHES) { expect(b.z < -79 || b.z > -65).toBe(true); expect(Math.sign(Math.cos(b.ry))).toBe(Math.sign(-72 - b.z)); }
});
it('eight people sit on each curved bench, on the stone, and look into their garden', () => {
  const each = CURVED.length / (GARDENS.length * CURVES.length);
  expect(each).toBe(8);
  CURVED.forEach((c, i) => {
    const [x, z] = GARDENS[Math.floor(i / each / CURVES.length)], dx = x / 2 - c.x, dz = z / 2 - c.z;
    expect((dx * Math.sin(c.ry) + dz * Math.cos(c.ry)) / Math.hypot(dx, dz)).toBeGreaterThan(0.6);
    expect(w.near(c.x, c.z).some(o => 'p' in o && inP(o.p!, c.x, c.z))).toBe(true); // the stone in solids.json is the one people sit on
    expect(Math.abs(w.height(c.x, c.z) - w.height(WOODEN[0].x, WOODEN[0].z))).toBeLessThan(0.05);
    if (i % each) expect(Math.hypot(c.x - CURVED[i - 1].x, c.z - CURVED[i - 1].z)).toBeGreaterThan(1.3);
  });
});
it('whoever gets up stands free in front of the bench, and can sit again', () => BENCH_SPOTS.forEach((c, i) => {
  const s = beforeBench(c), b = { ...s };
  w.bump(b, BODY);
  expect(Math.hypot(b.x - s.x, b.z - s.z)).toBeLessThan(0.01);
  expect(freeSpot(b, [])).toBe(i);
}));
it('one person for each bench, only from near', () => {
  const b = beforeBench(BENCH_SPOTS[2]);
  expect(freeSpot(b, [2])).not.toBe(2);
  expect(freeSpot(b, BENCH_SPOTS.keys())).toBe(-1);
  expect(freeSpot({ x: BENCH_SPOTS[0].x - BENCH_REACH - 0.1, z: BENCH_SPOTS[0].z }, [])).toBe(-1);
});
it('nobody walks through a bench', () => {
  const c = BENCH_SPOTS[0], b = { x: c.x, z: c.z + 3, ry: 0, sp: 0, jh: 0, vy: 0 };
  for (const s of BENCHES) { const q = { x: s.x + BENCH.w / 2 - 0.3, z: s.z }; w.bump(q, BODY); expect(Math.abs(q.x - s.x) > BENCH.w / 2 || Math.abs(q.z - s.z) > BENCH.d / 2).toBe(true); }
  for (let t = 0; t < 1; t += STEP) { walk(w, b, { a: Math.PI, l: 1, j: false }); expect(Math.max(Math.abs(b.x - c.x), Math.abs(b.z - c.z))).toBeGreaterThan(0.9); }
});

it('appends the same 58 ENSIA seat IDs on client and server after the restaurant chairs', () => {
  const campusSeats = [...BENCH_SPOTS, ...chairsOf(restaurants)];
  expect(seats.slice(0, campusSeats.length)).toEqual(campusSeats);
  expect(seats).toHaveLength(campusSeats.length + 58);
  const positions = (list: typeof seats) => list.map(c => [c.x, c.z, c.ry, c.lift, beforeBench(c)]);
  expect(positions(SEATS)).toEqual(positions(seats));
  const ai = doors.findIndex(d => d.key === 'ai');
  expect(seats.slice(campusSeats.length).every(c => roomAt(c.x, c.z) === ai)).toBe(true);
});

it('each ENSIA seat has space to stand and can be taken by only one player within reach', () => {
  const first = BENCH_SPOTS.length + chairsOf(restaurants).length;
  const ai = doors.findIndex(d => d.key === 'ai'), centre = roomCentre(ai), room = doors[ai].room!;
  for (let i = first; i < seats.length; i++) {
    const c = seats[i], stand = beforeBench(c), body = { ...stand };
    // Each pose belongs to a chair or bench solid in the room.
    expect(room.solids.some(([x, z, width, depth, h]) => h <= .15 &&
      Math.abs(c.x - centre.x - x) < width / 2 && Math.abs(c.z - centre.z - z) < depth / 2), `seat ${i}`).toBe(true);
    w.bump(body, BODY);
    expect(body, `stand up from seat ${i}`).toEqual(stand);
    expect(freeSpot(body, [], undefined, seats), `sit again on seat ${i}`).toBe(i);
    expect(freeSpot(body, [i], BENCH_REACH + .6, seats)).not.toBe(i);
  }
});

it('sitting at ENSIA does not get a restaurant order served', () => {
  const first = BENCH_SPOTS.length + chairsOf(restaurants).length;
  const service = createService(restaurants, () => 1);
  expect(service.order('student', 0, 0)).toBe(true);
  for (let i = first; i < seats.length; i++) {
    expect(service.step(STEP, () => i - BENCH_SPOTS.length)).toEqual([]);
    expect(service.meal('student')?.state).toBe('unseated');
  }
});

it('rejects an indoor sit request through a partition even with online reach slack', () => {
  const doors = [{ key: 'test', name: 'Test', x: 0, z: 0, nx: 0, nz: 1, room: { w: 10, d: 10, h: 5, solids: [[0, 0, .3, 5, 5]] as const } }];
  const spots = roomSeats(doors, [{ door: 'test', seats: [[-.8, 0, 90, 0, -1.6, 0]] }]);
  expect(freeSpot(beforeBench(spots[0]), [], undefined, spots)).toBe(0);
  expect(freeSpot({ x: -3.4, z: roomCentre(0).z }, [], BENCH_REACH + .6, spots)).toBe(-1);
  expect(freeSpot({ x: .8, z: roomCentre(0).z }, [], BENCH_REACH + .6, spots)).toBe(-1);
  expect(() => roomSeats(doors, [{ door: 'test', seats: [[-.8, 0, 90, 0, .8, 0]] }])).toThrow('stand within reach on clear floor');
});
