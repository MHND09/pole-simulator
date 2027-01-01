import { ENSIA_FIXTURE_IDS, type EnsiaFixture, type EnsiaFixtureId, type EnsiaFixtureState } from '../sim/ensia-fixtures.ts';

/** 'ef' from the phone: which fixture to use and the desired open/on state. */
export type EnsiaFixtureMsg = [kind: EnsiaFixture['kind'], id: EnsiaFixtureId, on: boolean];

export function parseEnsiaFixture(m: unknown): EnsiaFixtureMsg | null {
  if (!Array.isArray(m) || m.length !== 3) return null;
  const [kind, id, on] = m;
  return (kind === 'door' || kind === 'light') && ENSIA_FIXTURE_IDS.includes(id) && typeof on === 'boolean' ? [kind, id, on] : null;
}

/** Door flags in the low three bits and light flags in the next three. */
export const ENSIA_DOOR_MASK = (1 << ENSIA_FIXTURE_IDS.length) - 1;

export function packEnsiaFixtures(state: EnsiaFixtureState): number {
  let bits = 0;
  ENSIA_FIXTURE_IDS.forEach((id, i) => {
    if (state.doors[id]) bits |= 1 << i;
    if (state.lights[id]) bits |= 1 << (i + ENSIA_FIXTURE_IDS.length);
  });
  return bits;
}

export function readEnsiaFixtures(state: EnsiaFixtureState, bits: number): void {
  ENSIA_FIXTURE_IDS.forEach((id, i) => {
    state.doors[id] = !!(bits & (1 << i));
    state.lights[id] = !!(bits & (1 << (i + ENSIA_FIXTURE_IDS.length)));
  });
}
