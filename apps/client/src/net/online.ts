import { createVoice } from './voice.ts';
import CAMPUS from '@pole/map/campus.json';
import TOWN from '@pole/map/town.json';
import { HOUSES, RESTAURANTS } from '../places.ts';
import { worldData } from '@pole/map';
import { device } from './device.ts';
import { accountKey } from './account.ts';
import { ARENA_WORDS, BOUT_WORDS } from '@pole/content';
import { ARENA, BOUT, keepOut, ropes, type BoutMsg, type BoutNews, inArena, ON_BREAK, parseRefusal, type BreakWhy, type RespectNews, restaurantSolids, type MealMsg, type PlatesMsg, onMap, inRoom, airborne, POSTURE, ACT, BUTTONS, HOLD_FOR_BIG, MOVES, type HitButton, type HitNews, type HurtState, type AvatarCode, type LoadReport, type PerfReport, HOLD_TIME, PORT, PROTOCOL_VERSION, ROOM, STEP, createWorld, onFoot, seeded, travel, type BikeState, type RideState, type Rider, type InputMsg, type JoinOptions, type Delivered, type Look, type OrderState, type Pose, type Rand, type Roster, type Self, type Snapshot, type VoiceMsg, type VoiceNews, type Welcome, type WolfMsg, type WolfState, type RaceMsg, type RaceState, type RunMsg, type RunNews, type TableMsg, type TablesNews, type ChatMsg, type ChatNews } from '@pole/shared';
import { applyEnsiaDoorSolids, createEnsiaFixtureState, ENSIA_DOOR_MASK, packEnsiaFixtures, readEnsiaFixtures, type EnsiaFixture, type EnsiaFixtureMsg } from '@pole/shared';

/** A body on screen. Built and animated by the game, moved from here. */
interface Actor { x: number; z: number; y: number; ry: number; sp: number; jh: number; act?: number; hold?: number; eat?: number; snack?: number; v?: number; sr?: number }
interface Stick { a: number; l: number; x: number }
/** What the game lets this file do. */
export interface Hooks {
  me: Actor;
  add(l: Look & { rand: Rand }): Actor;
  remove(c: Actor): void;
  stick(): Stick;
  look(dt: number, s: Stick): void;
  hud(clock: number, title: string, text: string): void;
  panel(title: string, text: string, button: string, f: () => void): void;
  toast(t: string): void;
  beep(): void;
  circle(s: WolfState): void;
  race(s: RaceState): void;
  /** Is this player in a race? Then nobody walks around them, and they walk around nobody. */
  racing(id: number): boolean;
  /** Held at the start line. */
  held(): boolean;
  tables(s: TablesNews): void;
  /** The organised fights in the arena. */
  bout(m: BoutNews): void;
  /** 1: I fight and the edge holds me. -1: others fight and I stay outside. 0: the ring is free. */
  fence(): number;
  delivered(item: string, rider?: Actor): void;
  /** A kick landed. by, to: null when out of sight. hp: what is left. */
  hit(by: Actor | undefined, to: Actor | undefined, hp: number, move: number): void;
  /** A kick or a punch outside the ring. */
  invite(): void;
  /** Your own stunt, at once, without waiting for the server. */
  kick(move: number): void;
  voiceChanged(): void;
  /** Where the bikes are, and who rides them. */
  bikes(l: BikeState[]): void;
  /** You are on this bike now, -1: on foot. */
  ride(bike: number): void;
  /** You sit on this bench now, -1: you stand. */
  sit(bench: number): void;
  /** Jerya: what the server measured. */
  run(m: RunNews): void;
  /** The secret key of this phone for Jerya, '' when it was never used. */
  runKey(): string;
  /** What stands on the tables of the restaurants. */
  plates(l: PlatesMsg): void;
  /** What you ordered in a restaurant, with every snapshot. */
  meal(m?: MealMsg): void;
  /** A message of mine had a covered word. */
  warned(m: Extract<RespectNews, ['warn', ...unknown[]]>): void;
  /** Out of the online game for so many seconds. */
  rest(seconds: number, why: BreakWhy): void;
  /** Messages from everybody online. */
  chat(m: ChatNews): void;
  /** The seller gave you this. */
  bought(snack: string): void;
}

/** Other people are drawn a little in the past, between two known positions. The crowd is sent half as often. */
const DELAY_PLAYER = 100, DELAY_CROWD = 180;
const TICK_MS = STEP * 1000, SNAP_DISTANCE = 3;

interface Sample { t: number; x: number; z: number; ry: number; sp: number; jh: number; act: number }
interface Other { look: Look; c: Actor; buf: Sample[]; delay: number }

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixAngle = (a: number, b: number, k: number) => { let d = (b - a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; return a + d * k; };

interface Who { name: string; g: 'm' | 'f'; sch: any; hj: number; av: AvatarCode; from?: string } // any: checked by the server
const SEAT = 'polelife-seat', FRESH = 60000;
/** This page is too old for the server: load the new one and walk on where we were. False when that was just tried. */
function reloadWith(who: Who, from?: string) {
  try {
    if (Date.now() - Number(sessionStorage.getItem(SEAT + '-at')) < FRESH) return false;
    sessionStorage.setItem(SEAT + '-at', String(Date.now()));
    sessionStorage.setItem(SEAT, JSON.stringify({ ...who, ...(from && { from }) }));
  } catch { return false; }
  location.reload();
  return true;
}
/** Who was playing before the page reloaded itself, once. */
export function seatKept(): Who | null {
  try {
    const s = sessionStorage.getItem(SEAT);
    sessionStorage.removeItem(SEAT);
    return s && Date.now() - Number(sessionStorage.getItem(SEAT + '-at')) < FRESH ? JSON.parse(s) : null;
  } catch { return null; }
}

export async function netPlay(who: Who, h: Hooks) {
  const [{ Client }, { default: solids }] = await Promise.all([import('@colyseus/sdk'), import('@pole/map/solids.json')]);
  const w = createWorld(worldData(CAMPUS, TOWN.h, solids, restaurantSolids(RESTAURANTS)), HOUSES);
  const ensiaFixtures = createEnsiaFixtureState();
  const defaultFixtures = packEnsiaFixtures(ensiaFixtures);
  let fixtureBits: number | undefined;
  const client = new Client(`${location.protocol == 'https:' ? 'wss' : 'ws'}://${import.meta.env.DEV ? location.hostname + ':' + PORT : location.host}`);
  const join: JoinOptions = { dev: device(), v: PROTOCOL_VERSION, name: who.name, g: who.g, sch: who.sch, hj: who.hj ? 1 : 0, av: who.av };
  let room!: Awaited<ReturnType<typeof enter>>, welcome!: Welcome;
  const inbox: { s: Snapshot; at: number }[] = [], others = new Map<number, Other>();
  let down = false, fresh = true, gone = false, moving = false;
  let ping = -1, roster: Roster = [];
  const muted = new Set<number>();
  const voice = createVoice({
    id: () => welcome.id, me: h.me, at: id => others.get(id)?.c, muted: id => muted.has(id),
    send(m: VoiceMsg) { if (!down && !gone) room.send('v', m); },
    changed: h.voiceChanged, problem: h.toast,
  });

  const enter = (from?: string) => client.join(ROOM, { ...join, ...(accountKey() && { acc: accountKey() }), ...(from && { from }) });
  function syncFixtures(bits: number): boolean {
    if (bits === fixtureBits) return false;
    const doorsChanged = fixtureBits === undefined || (fixtureBits & ENSIA_DOOR_MASK) !== (bits & ENSIA_DOOR_MASK);
    readEnsiaFixtures(ensiaFixtures, fixtureBits = bits);
    if (doorsChanged) applyEnsiaDoorSolids(HOUSES, ensiaFixtures);
    return doorsChanged;
  }

  /** Joins and listens. Returns once the server has said who we are. */
  async function connect(from?: string) {
    const r = await enter(from);
    r.reconnection.minUptime = 0;
    const hello = new Promise<Welcome>((ok, no) => { r.onMessage('w', ok); setTimeout(() => no(new Error('The server does not answer.')), 8000); });
    r.onMessage('s', (s: Snapshot) => { if (r != room) return; inbox.push({ s, at: performance.now() }); if (inbox.length > 200) inbox.shift(); });
    r.onMessage('d', (d: Delivered) => { h.me.hold = HOLD_TIME; h.delivered(d.item, others.get(d.rider)?.c); });
    r.onMessage('f', ([by, to, hp, move]: HitNews) => { const at = (id: number) => id == welcome.id ? h.me : others.get(id)?.c; h.hit(at(by), at(to), hp, move); });
    r.onMessage('n', (t: number) => { const p = performance.now() - t; ping = ping < 0 ? p : mix(ping, p, 0.3); });
    r.onMessage('m', (m: Roster) => { roster = m; });
    r.onMessage('v', (m: VoiceNews) => { void voice.news(m); });
    r.onMessage('g', (s: WolfState) => h.circle(s));
    r.onMessage('r', (s: RaceState) => h.race(s));
    r.onMessage('y', (m: RunNews) => { if (r == room) h.run(m); });
    r.onMessage('e', (m: BoutNews) => { if (r == room) h.bout(m); });
    r.onMessage('t', (s: TablesNews) => h.tables(s));
    r.onMessage('x', (m: ChatNews) => h.chat(m));
    r.onMessage('z', (m: RespectNews) => { if (m[0] == 'warn') h.warned(m); else if (r == room) rest(m[1], m[2]); });
    r.onMessage('k', (id: string) => h.bought(id));
    r.onMessage('q', (l: PlatesMsg) => h.plates(l));
    r.onMessage('b', (l: BikeState[]) => h.bikes(l));
    r.onMessage('u', () => { if (r == room) void move(); });
    r.onDrop(() => { if (r != room || moving) return; down = true; h.toast('Connection lost. Trying again…'); });
    r.onReconnect(() => { if (r != room || moving) return; down = false; fresh = true; pending = []; voice.again(); h.toast('Back online'); });
    r.onLeave(() => { if (r == room && !gone && !moving) void move(); });
    try { welcome = await hello; } catch (e) { void r.leave(); throw e; }
    room = r;
    syncFixtures(welcome.ensia ?? defaultFixtures);
    if (h.runKey()) r.send('y', ['hello', h.runKey()]);
  }

  function rest(seconds: number, why: BreakWhy) {
    gone = true;
    if (room) room.reconnection.enabled = false;
    void voice.setMic('off');
    h.rest(seconds, why);
  }
  /** True when the server says that this phone has a break. */
  function resting(e: any) { // any: whatever the network throws
    const b = e?.code == ON_BREAK && parseRefusal(e.message);
    if (b) rest(b.seconds, b.why);
    return !!b;
  }

  /** The server was updated, or is gone: take the same place in the one that answers now. */
  async function move() {
    moving = down = true;
    const old = room;
    old.reconnection.enabled = false;
    for (let n = 0; n < 12; n++) {
      try {
        await connect(welcome.ticket);
        void old.leave();
        const [x, z, ry] = welcome.spawn;
        cur = body(x, z, ry); prev = { ...cur }; pending = []; inbox.length = 0;
        seq = acc = ex = ez = 0; offset = Infinity; order = null; fresh = true; moving = down = false;
        voice.again();
        return;
      } catch (e: any) { // any: whatever the network throws
        if (e?.code == 426 && reloadWith(who, welcome.ticket)) return;
        if (resting(e)) return;
        await new Promise(r => setTimeout(r, Math.min(500 * (n + 1), 3000)));
      }
    }
    moving = false; gone = true;
    void voice.setMic('off');
    h.panel('Disconnected', 'The connection to the campus was lost.', 'Reload', () => location.reload());
  }

  await connect(who.from).catch(async e => {
    if (resting(e)) return new Promise(() => {}); // the page starts again after it
    if (/no rooms|locked|seat/i.test(e?.message)) throw new Error('The campus is full. Try again later.');
    if (e?.code == 426) { if (reloadWith(who)) return new Promise(() => {}); throw new Error(e.message); }
    await new Promise(r => setTimeout(r, 700)); // perhaps in the middle of an update
    await connect(who.from).catch(() => { throw new Error('Could not reach the server. Try again in a moment.'); });
  });
  const pinger = setInterval(() => { if (gone) clearInterval(pinger); else if (!down) room.send('n', performance.now()); }, 1000);

  const [sx, sz, sry] = welcome.spawn, body = (x: number, z: number, ry: number): Rider => onFoot({ x, z, ry, sp: 0, jh: 0, vy: 0 });
  let cur = body(sx, sz, sry), prev = { ...cur }, pending: InputMsg[] = [], seq = 0, acc = 0, ex = 0, ez = 0, wantJump = false;
  let offset = Infinity, clock = 480, tick = 0, order: OrderState | null = null, online = 1, biggest = 0, hurt: HurtState | null = null, cool = 0, leap = 0, last = -1, riding = -1, bench = -1, sitting = -1, holding: ReturnType<typeof setTimeout> | undefined, pressed: HitButton | null = null;
  /** Players on their feet, as drawn: the same people the server makes me walk around, a moment ago. The difference is small and slides away. */
  const LOW: number[] = [ACT.down, ACT.ride, ACT.bench, ACT.dine, ...Object.values(POSTURE)];
  const standing = () => h.racing(welcome.id) ? [] : [...others.values()].filter(o => o.look.kind == 'player' && !h.racing(o.look.id) && !LOW.includes(o.c.act ?? ACT.none) && Math.abs(o.c.x - cur.x) < 6 && Math.abs(o.c.z - cur.z) < 6).map(o => o.c);
  const run = (c: Rider, [, a, l, j]: InputMsg, people: { x: number; z: number; jh?: number }[]) => { travel(w, c, { a: a / 1000, l: l / 100, j: j == 1 }, people); const f = h.fence(); if (f > 0) ropes(c); else if (f < 0 && !inRoom(c.z)) keepOut(c); };

  /** The server is right. Take its state, then replay what it has not seen yet. */
  function reconcile(ack: number, [x, z, ry, jh, vy]: Self, [bike, v, sr]: RideState = [-1, 0, 0], doorChanged = false) {
    pending = pending.filter(i => i[0] > ack);
    const c = { x, z, ry, jh, vy, sp: cur.sp, bike, v, sr }, people = standing();
    for (const i of pending) run(c, i, people);
    const dx = cur.x - c.x, dz = cur.z - c.z, d = Math.hypot(dx, dz);
    biggest = Math.max(biggest, d);
    if (doorChanged) { cur = c; prev = { ...c }; ex = ez = 0; return; }
    if (d > SNAP_DISTANCE) ex = ez = 0; else { ex += dx; ez += dz; } // small errors are hidden by sliding, large ones jump
    prev = { ...c, x: prev.x - dx, z: prev.z - dz, ry: prev.ry, jh: prev.jh };
    cur = c;
  }

  function place(p: Pose, t: number) {
    const o = others.get(p[0]);
    if (!o) return;
    o.buf.push({ t, x: p[1] / 100, z: p[2] / 100, ry: p[3] / 1000, sp: p[4] / 10, jh: p[5] / 100, act: p[6] });
    if (o.buf.length > 40) o.buf.shift();
  }

  function read({ s, at }: { s: Snapshot; at: number }) {
    const t = s.t * TICK_MS, late = at - t; // the fastest messages tell the real delay
    offset = !(Math.abs(late - offset) < 2000) || late < offset ? late : mix(offset, late, 0.01);
    clock = s.clock;
    tick = s.t;
    order = s.order ?? null;
    hurt = s.hurt ?? null;
    online = s.online;
    if (fresh) { // first message, or back after a cut: forget who left meanwhile
      fresh = false;
      const here = new Set(s.add?.map(l => l.id));
      for (const [id, o] of others) if (here.has(id)) o.buf = []; else { h.remove(o.c); others.delete(id); }
    }
    for (const look of s.add ?? []) {
      const o = others.get(look.id);
      if (!o || JSON.stringify(o.look) == JSON.stringify(look)) continue; // changed clothes: same person, new body
      const { x, z, ry, y } = o.c;
      h.remove(o.c);
      o.look = look;
      o.c = Object.assign(h.add({ ...look, rand: seeded(look.seed) }), { x, z, ry, y });
    }
    for (const look of s.add ?? []) if (!others.has(look.id)) others.set(look.id, { look, c: h.add({ ...look, rand: seeded(look.seed) }), buf: [], delay: look.kind == 'player' || ['courier', 'ambulance', 'medic', 'nurse', 'waiter'].includes(look.kind) ? DELAY_PLAYER : DELAY_CROWD });
    for (const p of s.p) place(p, t);
    for (const id of s.del ?? []) { const o = others.get(id); if (o) { h.remove(o.c); others.delete(id); } }
    h.meal(s.meal);
    bench = s.bench ?? -1;
    if (bench >= 0) pending = []; // the server threw them away too
    const doorChanged = s.ensia !== undefined && syncFixtures(s.ensia);
    reconcile(s.ack, s.me, s.ride, doorChanged);
  }

  function draw(o: Other, now: number) {
    const b = o.buf, t = now - offset - o.delay, c = o.c;
    if (!b.length) return;
    while (b.length > 2 && b[1].t <= t) b.shift();
    const p = b[0], q = b[1] ?? p, k = q == p || Math.abs(q.z - p.z) > 20 ? 1 : Math.max(0, Math.min(1, (t - p.t) / (q.t - p.t))), x = mix(p.x, q.x, k), z = mix(p.z, q.z, k);
    if (Math.hypot(x - c.x, z - c.z) > 4) c.y = w.height(x, z);
    c.x = x; c.z = z; c.ry = mixAngle(p.ry, q.ry, k); c.jh = mix(p.jh, q.jh, k); c.act = p.act; c.sp = t - q.t > 400 ? 0 : q.sp;
  }

  const inRing = () => Math.hypot(cur.x - ARENA.x, cur.z - ARENA.z) < BOUT.near;
  function kick(move: number) {
    if (inRoom(cur.z) || cur.bike >= 0 || bench >= 0 || h.racing(welcome.id)) return; // nobody fights inside, on a bike or on a bench
    const t = performance.now();
    if (down || gone || hurt?.[1] || t < cool) return;
    if (h.fence() < 0 && !welcome.brawl && inRing()) { cool = t + 400; return h.toast(BOUT_WORDS.watch); }
    if (h.fence() > 0 && h.held()) return;
    if (!welcome.brawl && !inArena(cur)) { cool = t + 400; return h.invite(); }
    cool = t + MOVES[move].every * 1000;
    leap = t + MOVES[move].hit * 1000;
    h.kick(move);
    room.send('f', move);
  }

  return {
    get id() { return welcome.id; }, rand: () => seeded(welcome.seed), spawn: welcome.spawn,
    /** Once per frame. */
    step(dt: number) {
      if (gone) return;
      for (const m of inbox.splice(0)) read(m);
      const s = hurt?.[1] || bench >= 0 || h.held() || performance.now() < leap ? { a: 0, l: 0, x: 0 } : h.stick();
      acc += dt;
      while (acc >= STEP) {
        acc -= STEP;
        prev = { ...cur };
        const i: InputMsg = [seq + 1, Math.round(s.a * 1000), Math.round(s.l * 100), wantJump ? 1 : 0];
        wantJump = false;
        if (down || (!i[2] && !i[3] && !airborne(w, cur) && !cur.v)) { cur.sp = 0; continue; } // standing still costs no data
        seq++;
        run(cur, i, standing());
        pending.push(i);
        room.send('i', i);
      }
      const k = acc / STEP, fade = Math.exp(-10 * dt), me = h.me;
      ex *= fade; ez *= fade;
      me.x = mix(prev.x, cur.x, k) + ex; me.z = mix(prev.z, cur.z, k) + ez;
      me.ry = mixAngle(prev.ry, cur.ry, k); me.jh = mix(prev.jh, cur.jh, k); me.sp = cur.sp;
      if (cur.bike != riding) h.ride(riding = cur.bike);
      if (bench != sitting) h.sit(sitting = bench);
      me.v = cur.v; me.sr = cur.sr;
      if (me.hold) me.hold = Math.max(0, me.hold - dt);
      me.act = hurt?.[1] ? ACT.down : me.hold ? ACT.hold : me.eat && cur.bike < 0 ? me.snack : ACT.none;
      const now = performance.now();
      for (const o of others.values()) draw(o, now);
      h.look(dt, s);
    },
    race(m: RaceMsg) { if (!down) room.send('r', m); },
    bout(m: BoutMsg) { if (!down) room.send('e', m); },
    table(m: TableMsg) { if (!down) room.send('t', m); },
    wolf(m: WolfMsg) { if (!down) room.send('g', m); },
    /** False: not sent, the line is cut. */
    chat(m: ChatMsg) { if (down || gone) return false; room.send('x', m); return true; },
    actor(id: number) { return id == welcome.id ? h.me : others.get(id)?.c; },
    /** Through the door in front of me. */
    door() { if (!down) room.send('h'); },
    get ensiaFixtures() { return ensiaFixtures; },
    ensiaFixture({ kind, id }: EnsiaFixture) {
      if (down || gone) return;
      const state = kind === 'door' ? ensiaFixtures.doors : ensiaFixtures.lights;
      room.send('ef', [kind, id, !state[id]] satisfies EnsiaFixtureMsg);
    },
    /** On the bike in front of me, or off. */
    bike() { if (!down) room.send('b'); },
    /** On the bench in front of me, or up again. */
    bench() { if (!down) room.send('c'); },
    /** Jerya: start, pause, finish, upload. */
    run(m: RunMsg) { if (!down && !gone) room.send('y', m); },
    /** A dish, at the counter of a restaurant. */
    meal(dish: number) { if (!down) room.send('q', dish); },
    /** A snack from the kiosk. */
    snack(id: string) { if (!down) room.send('k', id); },
    order(item: string) { if (!down) room.send('o', item); },
    /** Where the rider with your order is. */
    get coming() { return order && { distance: order[1] * 2, at: others.get(order[0])?.c }; },
    get ping() { return ping; },
    voice, muted,
    friends,
    /** Players in sight, the nearest first. */
    near,
    report(kind: 'p' | 'l', m: PerfReport | LoadReport) { if (!down && !gone) room.send(kind, m); },
    /** Tap: one of the quick moves, never the same twice. Hold: the big one. */
    press(b: HitButton) { clearTimeout(holding); pressed = b; holding = setTimeout(() => { pressed = null; kick(BUTTONS[b].hold); }, HOLD_FOR_BIG * 1000); },
    release() {
      clearTimeout(holding);
      if (!pressed) return;
      const other = BUTTONS[pressed].tap.filter(m => m != last);
      last = other[Math.floor(Math.random() * other.length)];
      pressed = null;
      kick(last);
    },
    get hurt() { return hurt; },
    jump() { if (!hurt?.[1] && bench < 0 && !h.held() && !airborne(w, cur) && !wantJump) { wantJump = true; h.beep(); } },
    hud() { if (hurt?.[1]) h.hud(clock, 'Knocked out', h.fence() > 0 ? BOUT_WORDS.out : hurt[2] < -1 ? ARENA_WORDS.rise.replace('{s}', String(-2 - hurt[2])) : hurt[2] < 0 ? 'Waiting for help…' : hurt[2] < 8 ? 'Help is here' : `Help on its way: ${hurt[2]} m`); else h.hud(clock, online == 1 ? 'You are alone here' : `${online} players here`, names()); },
    /** Opens the page again and walks on from here, with new settings. */
    again() {
      try { sessionStorage.setItem(SEAT + '-at', String(Date.now())); sessionStorage.setItem(SEAT, JSON.stringify({ ...who, hj: join.hj, av: join.av, from: welcome.ticket })); } catch { /* starts at the door then */ }
      location.href = location.pathname;
    },
    dress(hj: number, av: AvatarCode) { join.hj = hj ? 1 : 0; join.av = av; if (!down) room.send('a', [hj ? 1 : 0, av]); },
    menu() { h.panel('Online', `${online == 1 ? 'Nobody else is online yet.' : `${online} players on campus.`} ${names()}`, 'Back to campus', () => {}); },
    /** For the tests. */
    /** For the tests: measure the errors of the prediction from now on. */
    measure() { biggest = 0; },
    get info() { return { online, tick, others: [...others.values()].map(o => ({ ...o.look, x: o.c.x, z: o.c.z, jh: o.c.jh })), pending: pending.length, biggestError: biggest, x: cur.x, z: cur.z }; },
    get room() { return room; },
  };

  function near() { return [...others].filter(([, o]) => o.look.kind == 'player').map(([id, o]) => ({ id, name: o.look.name!, distance: Math.hypot(o.c.x - h.me.x, o.c.z - h.me.z) * 2 })).sort((a, b) => a.distance - b.distance); }

  /** Every other player on the campus, the nearest first. Those in sight are where you see them. */
  function friends() {
    if (online < 2) return [];
    const me = onMap(HOUSES, h.me);
    return roster.filter(([id]) => id != welcome.id).map(([id, name, rx, rz]) => {
      const c = others.get(id)?.c, { x, z } = c ? onMap(HOUSES, c) : { x: rx, z: rz };
      return { id, name, x, z, distance: Math.round((c ? Math.hypot(c.x - h.me.x, c.z - h.me.z) : Math.hypot(x - me.x, z - me.z)) * 2) };
    }).sort((a, b) => a.distance - b.distance);
  }

  function names() {
    const n = near(), first = n.slice(0, 3).map(o => `${o.name} (${Math.round(o.distance)} m)`).join(', ');
    return n.length ? `Near you: ${first}${n.length > 3 ? ` and ${n.length - 3} more` : ''}` : online > 1 ? (friends()[0] ? `${friends()[0].name} is ${friends()[0].distance} m away. Tap the map to meet.` : 'Nobody near you.') : 'Open this address on another phone.';
  }
}
