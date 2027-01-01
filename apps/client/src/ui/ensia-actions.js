import { KIOSK, VENDING, vendingItem } from '@pole/content';
import { roomAt, roomCentre, atWaterMachine, EAT_EVERY, createEnsiaFixtureState, ensiaFixtureNear,
  toggleEnsiaFixture, applyEnsiaDoorSolids } from '@pole/shared';
import { boards, computers } from '../../../../places/sidi-abdellah/ensia/displays.js';

export function schoolActions({ doors, player, network, choice, toast, beep, openMap, cash, spend }) {
  const solo = createEnsiaFixtureState();
  applyEnsiaDoorSolids(doors, solo);
  const state = () => network()?.ensiaFixtures ?? solo;
  const leave = ['Cancel', null, 1];

  function dispensed(id) {
    const item = vendingItem(id);
    if (!item) return false;
    player().full = EAT_EVERY;
    beep(850, .13);
    toast(`${item.name}. Saha!`);
    return true;
  }

  function vend(item) {
    const me = player(), net = network();
    if (!atWaterMachine(doors, me)) return toast('Move closer to the machine');
    if (me.full) return toast(KIOSK.busy);
    if (net) return net.snack(item.id);
    if (cash() < item.price) return toast('Not enough money');
    spend(item.price, item.health);
    dispensed(item.id);
  }

  function vending() {
    const online = !!network();
    const options = VENDING.map(item => {
      const detail = online ? `+${item.hearts} ${item.hearts === 1 ? 'heart' : 'hearts'}`
        : `${item.price} DA  ·  +${item.health} HP`;
      return [`${item.name}  ·  ${detail}`, () => vend(item)];
    });
    choice('Drinks & snacks', online ? 'Free on campus.' : `You have ${cash()} DA.`, [...options, leave]);
  }

  function write(target, title) {
    const field = document.createElement('textarea');
    field.maxLength = 150;
    field.rows = 5;
    field.value = target.text || '';
    field.placeholder = 'Write here';
    field.setAttribute('aria-label', title);
    field.style.cssText = 'width:100%;box-sizing:border-box;padding:12px;border-radius:10px;font:16px sans-serif;color:#144986;background:#eff4f3';
    for (const key of ['keydown', 'keyup']) field.addEventListener(key, e => e.stopPropagation());
    choice(title, 'Private to this session. Up to five lines.', [
      ['Save', () => {
        target.text = field.value.split('\n').slice(0, 5).join('\n');
        beep(670, .08);
      }],
      ['Erase', () => { target.text = ''; }, 1], leave,
    ]);
    document.getElementById('opts').prepend(field);
    field.focus();
  }

  function seated(stand) {
    const seat = player().sit, i = roomAt(seat.x, seat.z);
    const rise = ['Stand up', stand];
    if (doors[i]?.key !== 'ai') return rise;
    const o = roomCentre(i);
    const pc = computers.find(c => Math.abs(c.x - seat.x + o.x) < .2 &&
      Math.abs(c.z + 1.85 - seat.z + o.z) < .3);
    if (!pc) return rise;
    return ['Use PC', () => {
      pc.on = true;
      choice('ENSIA lab', 'Workstation ' + (computers.indexOf(pc) + 1), [
        ['Notebook', () => write(pc, 'Lab notebook')], ['Map', openMap],
        ['Shut down', () => { pc.on = false; }], rise, ['Back', null, 1],
      ]);
    }];
  }

  function near() {
    const me = player(), net = network();
    if (atWaterMachine(doors, me)) return ['Vending', vending];
    const target = ensiaFixtureNear(doors, me);
    if (target) {
      const { kind, id } = target;
      const label = kind === 'door' ? (state().doors[id] ? 'Close door' : 'Open door')
        : (state().lights[id] ? 'Lights off' : 'Lights on');
      return [label, () => {
        if (net) return net.ensiaFixture(target);
        if (!toggleEnsiaFixture(doors, solo, me, target, [me])) return toast('Step clear of the doorway');
        applyEnsiaDoorSolids(doors, solo);
        beep(370, .06);
      }];
    }
    const o = roomCentre(roomAt(me.x, me.z));
    const board = boards.find(b => Math.hypot(me.x - o.x - b.x, me.z - o.z - b.z) < 4.6);
    if (board) return ['Write', () => write(board, board.name + ' whiteboard')];
  }

  return { near, seated, state, dispensed };
}
