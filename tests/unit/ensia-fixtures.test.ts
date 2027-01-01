import { describe, expect, it } from 'vitest';
import { createCampusRoomWorld, doors } from '../../apps/server/src/world.ts';
import { applyEnsiaDoorSolids, createEnsiaFixtureState, ENSIA_FIXTURE_IDS, ENSIA_FIXTURES, ensiaFixtureNear, packEnsiaFixtures, parseEnsiaFixture, readEnsiaFixtures, roomCentre, toggleEnsiaFixture, walk, type Body } from '../../packages/shared/src/index.ts';

const centre = roomCentre(doors.findIndex(door => door.key === 'ai'));
const at = (x: number, z: number): Body => ({ x: centre.x + x, z: centre.z + z });

describe('ENSIA fixtures', () => {
  it.each(ENSIA_FIXTURE_IDS)('opens the %s doorway and blocks movement when closed on either side', id => {
    const campus = createCampusRoomWorld();
    const { axis, solid: [x, z] } = ENSIA_FIXTURES[id];
    const target = { kind: 'door', id } as const;

    for (const side of [-1, 1]) {
      const start = axis === 'z' ? at(x + side * 1.6, z) : at(x, z + side * 1.6);
      const direction = axis === 'z' ? -side * Math.PI / 2 : side === -1 ? 0 : Math.PI;
      const progress = (p: Body) => side * (axis === 'z' ? p.x - centre.x - x : p.z - centre.z - z);
      const cross = () => {
        const player = { ...start, ry: direction, sp: 0, jh: 0, vy: 0 };
        for (let s = 0; s < 5; s++) walk(campus.world, player, { a: direction, l: 1, j: s === 0 });
        return progress(player);
      };

      expect(ensiaFixtureNear(campus.doors, start)).toEqual(target);
      expect(cross()).toBeGreaterThan(.7);
      expect(toggleEnsiaFixture(campus.doors, campus.fixtures, start, target, [])).toBe(true);
      applyEnsiaDoorSolids(campus.doors, campus.fixtures);
      expect(cross()).toBeLessThan(-1);
      expect(toggleEnsiaFixture(campus.doors, campus.fixtures, start, target, [])).toBe(true);
      applyEnsiaDoorSolids(campus.doors, campus.fixtures);
    }
  });

  it('rejects a close if the caller or another occupant overlaps the footprint', () => {
    const { doors, fixtures } = createCampusRoomWorld();
    const target = { kind: 'door', id: 'lab' } as const;
    const user = at(-23, -.8);
    expect(toggleEnsiaFixture(doors, fixtures, user, target, [])).toBe(true);
    expect(toggleEnsiaFixture(doors, fixtures, at(-23, -2), target, [])).toBe(false);
    expect(toggleEnsiaFixture(doors, fixtures, user, target, [at(-23, -1.4)])).toBe(false);
    expect(fixtures.doors.lab).toBe(true);
    expect(toggleEnsiaFixture(doors, fixtures, user, target, [at(-23, -1.2)])).toBe(true);
    expect(fixtures.doors.lab).toBe(false);
  });

  it.each(ENSIA_FIXTURE_IDS)('links both %s switches and checks the room and range', id => {
    const campus = createCampusRoomWorld();
    const { axis, switches } = ENSIA_FIXTURES[id];
    const target = { kind: 'light', id } as const;
    for (const [i, { x, z }] of switches.entries()) {
      const outward = i ? 1 : -1;
      const user = axis === 'z' ? at(x + outward, z) : at(x, z + outward);
      expect(ensiaFixtureNear(campus.doors, user)).toEqual(target);
      expect(toggleEnsiaFixture(campus.doors, campus.fixtures, user, target, [])).toBe(true);
    }
    expect(campus.fixtures.lights).toEqual({ td: true, lab: true, amphi: true });
    expect(ensiaFixtureNear(campus.doors, at(0, 0))).toBeUndefined();
    expect(toggleEnsiaFixture(campus.doors, campus.fixtures, at(0, 0), target, [])).toBe(false);
    expect(toggleEnsiaFixture(campus.doors, campus.fixtures, switches[0], target, [])).toBe(false);
    const otherRoom = { ...centre, x: centre.x + 200 };
    const refused = { x: otherRoom.x + switches[0].x, z: otherRoom.z + switches[0].z };
    expect(toggleEnsiaFixture(campus.doors, campus.fixtures, refused, target, [])).toBe(false);
  });

  it('isolates campus room fixtures and leaves each static solid in place', () => {
    const campus = createCampusRoomWorld(), other = createCampusRoomWorld();
    const staticRoom = doors.find(door => door.key === 'ai')!.room!;
    const solids = () => campus.doors.find(door => door.key === 'ai')!.room!.solids;
    expect(solids()).toHaveLength(staticRoom.solids.length + 3);
    campus.fixtures.doors.td = true;
    campus.fixtures.lights.lab = false;
    applyEnsiaDoorSolids(campus.doors, campus.fixtures);
    applyEnsiaDoorSolids(campus.doors, campus.fixtures);
    expect(solids()).toEqual([...staticRoom.solids, ENSIA_FIXTURES.lab.solid, ENSIA_FIXTURES.amphi.solid]);
    expect(other.fixtures).toEqual(createEnsiaFixtureState());
    const point = at(11, 5);
    campus.world.bump(point, .6);
    expect(point).toEqual(at(11, 5));
    other.world.bump(point, .6);
    expect(point).toEqual(at(11.72, 5));
  });

  it('round-trips all the door and light flags and parses only a fixture intent', () => {
    const state = createEnsiaFixtureState();
    for (let bits = 0; bits < 64; bits++) {
      readEnsiaFixtures(state, bits);
      expect(packEnsiaFixtures(state)).toBe(bits);
    }
    expect(parseEnsiaFixture(['light', 'td', false])).toEqual(['light', 'td', false]);
    for (const bad of [null, ['door', '__proto__', true], ['door', 'lab', 1], ['door', 'lab'], ['switch', 'td', false], ['door', 'amphi', true, { x: 0, z: 0 }]]) {
      expect(parseEnsiaFixture(bad)).toBeNull();
    }
  });
});
