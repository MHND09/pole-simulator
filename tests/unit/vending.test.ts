import { expect, it, vi } from 'vitest';
import { schoolActions } from '../../apps/client/src/ui/ensia-actions.js';
import { createCampusRoomWorld, doors } from '../../apps/server/src/world.ts';
import { SNACKS, VENDING, vendingItem } from '../../packages/content/src/index.ts';
import { EAT_EVERY, atWaterMachine, roomCentre } from '../../packages/shared/src/index.ts';

it('dispenses only at the front of the ENSIA machines', () => {
  const i = doors.findIndex(d => d.key === 'ai');
  const at = (x: number, z: number, room = i) => {
    const o = roomCentre(room);
    return atWaterMachine(doors, { x: o.x + x, z: o.z + z });
  };
  for (const z of [27, 28.25, 29.5]) expect(at(-8.6, z)).toBe(true);
  expect(at(-11.5, 28.25)).toBe(false);
  expect(at(-8.6, 32)).toBe(false);
  expect(at(-8.6, 28.25, i + 1)).toBe(false);
  expect(atWaterMachine(doors, { x: -8.6, z: 28.25 })).toBe(false);
});

it('recognizes only exact vending IDs and never kiosk items or client-supplied rewards', () => {
  expect(new Set(VENDING.map(s => s.id)).size).toBe(VENDING.length);
  for (const id of [...SNACKS.map(s => s.id), ['water'], { id: 'water', hearts: 6 }, 'unknown', null]) {
    expect(vendingItem(id)).toBeUndefined();
  }
});

function machine(online = false, cash = 100) {
  const centre = roomCentre(doors.findIndex(d => d.key === 'ai'));
  const me = { x: centre.x - 8.6, z: centre.z + 28.25, full: 0 };
  const snack = vi.fn(), spend = vi.fn(), choice = vi.fn();
  const school = schoolActions({
    doors: createCampusRoomWorld().doors, player: () => me, network: () => online ? { snack } : null,
    spend, cash: () => cash, choice, toast: vi.fn(), beep: vi.fn(), openMap: vi.fn(),
  });
  const action = school.near();
  expect(action?.[0]).toBe('Vending');
  const open = action?.[1];
  if (typeof open !== 'function') throw Error('Missing vending menu');
  open();
  const options: [string, () => void][] = choice.mock.calls[0][2];
  return { me, snack, spend, school, select: (name: string) => options.find(([label]) => label.startsWith(name))![1]() };
}

it.each(VENDING)('charges the displayed price for $name once and waits for the server online', item => {
  const solo = machine(false, item.price);
  solo.select(item.name);
  solo.select(item.name);
  expect(solo.spend).toHaveBeenCalledExactlyOnceWith(item.price, item.health);
  expect(solo.me.full).toBe(EAT_EVERY);

  const online = machine(true, 0);
  online.select(item.name);
  expect(online.snack).toHaveBeenCalledExactlyOnceWith(item.id);
  expect(online.spend).not.toHaveBeenCalled();
  expect(online.me.full).toBe(0);
  expect(online.school.dispensed(item.id)).toBe(true);
  expect(online.me.full).toBe(EAT_EVERY);
});

it('checks cash and proximity when choosing a snack', () => {
  const poor = machine(false, 0), far = machine();
  far.me.x += 5;
  for (const player of [poor, far]) {
    player.select('Biscuits');
    expect(player.spend).not.toHaveBeenCalled();
    expect(player.me.full).toBe(0);
  }
});
