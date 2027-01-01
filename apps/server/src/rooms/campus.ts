import { randomBytes } from 'node:crypto';
import { Room, ServerError, type AuthContext, type Client } from '@colyseus/core';
import { ANIMATOR, COURSES, DISHES, ITEMS, RESIDENCES, SNACKS, mayEnter, vendingItem, WOLF_BOTS } from '@pole/content';
import { ARENA, createBouts, parseBout, keepOut, type BoutNews, ropes, COUNT_OUT, inArena, ON_BREAK, parseRespect, atWaterMachine, ACT, BAT, BITE, CHAT_SPOTS, BODY, BY_BAT, BY_DOG, createDogs, createGuards, harm, EATING, EAT_EVERY, EAT_TIME, atKiosk, kioskAt, kioskOpen, atCounter, createService, MEAL_STATES, type MealMsg, type PlatesMsg, BENCH_SPOTS, BENCH_REACH, beforeBench, freeSpot, bikeStands, createBikes, onFoot, travel, type BikeState, type RideState, type Rider, HEALTH, HEAR_SIREN, MOVES, PROTOCOL_VERSION, RECONNECT_SECONDS, SEE, STEP, TICK_RATE, UNSEE, createCircle, createRaces, parseRace, createTables, createFleet, createRescue, fighter, freeName, inRoom, onMap, throughDoor, parseDress, parseInput, parseLoad, parsePerf, parseJoin, parseTable, parseVoice, parseWolf, kick, leaping, recover, revive, seeded, strike, tableNear, type Fighter, type HitNews, type HurtState, type InputMsg, type Courier, type Customer, type Delivered, type Fleet, type JoinOptions, type Look, type PerfReport, type Roster, type Pose, type Snapshot, type Welcome } from '@pole/shared';
import { applyEnsiaDoorSolids, inEnsia, packEnsiaFixtures, parseEnsiaFixture, toggleEnsiaFixture } from '@pole/shared';
import { createCrowd, stepCrowd, type Npc } from '../systems/crowd.ts';
import { addLoad, measure, slowest, stepTime, type PlayerRow } from '../systems/meter.ts';
import { GAMES } from '../systems/games.ts';
import { log } from '../systems/log.ts';
import { openRecords } from '../races/store.ts';
import { openPlayers, phoneKey } from '../players/store.ts';
import { activities } from '../jerya/index.ts';
import { createRuns, type Runner } from '../jerya/runs.ts';
import { lastTime, saveSeats, takeSeat, type Seat } from '../systems/seats.ts';
import { createVoice } from '../systems/voice.ts';
import { createChat, type ChatDesk } from '../systems/chat.ts';
import { mask } from '../systems/mask.ts';
import { createRespect, type RespectDesk } from '../systems/respect.ts';
import { DATA } from '../feedback/store.ts';
import { MAX_PLAYERS, TOO_BUSY } from '../limits.ts';
import { createCampusRoomWorld, doors, places, restaurants, roads, seats } from '../world.ts';

const MINUTES_PER_SECOND = 1.4, START_CLOCK = 480;
/** Inputs a phone may catch up after a network hiccup. Beyond that they are dropped, so nobody can run faster than the game allows. */
const BURST = 6;
/** Steps run at once after the computer was busy. */
const MAX_CATCH_UP = 5;
/** Ordinary Sonex riders at the same time. Orders of players come on top. */
const RIDERS = 2;
const NOBODY: Rider[] = [];
const KIOSK = kioskAt(doors);
const LOG_EVERY = 60;
/** Steps between two calls to everybody online that a fight is starting. */
const CALL_EVERY = (Number(process.env.TEST_CALL) || 240) * TICK_RATE;
/** Who stands nearer than this sees what happens in the ring. */
const RING_SIDE = 32;
/** Every so many steps the places are written down, so that a crash costs a few seconds at most. */
const SAVE_EVERY = 5 * TICK_RATE;
/** Steps between getting on a bike or a bench and off again. */
const USE_EVERY = TICK_RATE / 2;
/** Only for tests: everybody starts at this place, "x,z". */
const TEST_CLOCK = Number(process.env.TEST_CLOCK ?? START_CLOCK);
/** Everybody reads the name above a head. */
const decent = (name: string) => mask(name) == name ? name : 'Student';
/** Seconds, for the tests: a break of ten minutes is too long for them. */
const TEST_BREAK = Number(process.env.TEST_BREAK) || 0;
/** FIGHTS=everywhere: as it was before the arena. */
const BRAWL = process.env.FIGHTS == 'everywhere';
const TEST_SPAWN = process.env.TEST_SPAWN?.split(',').map(Number);

interface Player { /** for the scores: the account, or the phone */ who: string; asked: number; /** seconds until they get up by themselves, 0: an ambulance comes */ rise: number; run: Runner; ticket: string; f: Fighter; look: Look; dressed: number; body: Rider & Customer; used: number; bench: number; eat: number; snack: number; order: { item: string; rider: Courier } | null; client: Client; queue: InputMsg[]; ack: number; credit: number; idle: number; sees: Set<number>; again: boolean; perf: PerfReport | null; loaded: boolean; /** players shown at once */ most: number; since: number; bytes: [number, number, number, number, number] }

const pose = (id: number, b: { x: number; z: number; ry: number; sp: number; jh?: number; hold?: number }, act?: number): Pose =>
  [id, Math.round(b.x * 100), Math.round(b.z * 100), Math.round((b.ry % 6.2832) * 1000), Math.round(b.sp * 10), Math.round((b.jh ?? 0) * 100), act ?? (b.hold ? ACT.hold : ACT.none)];

/** Players shown at once on one phone, the nearest first: an old phone cannot draw a hundred. The map still shows everybody. */
const MAX_SEEN = 40, SEEN_BY_WEAK: Record<string, number> = { 'Very light': 16, Light: 26 };
/** Somebody already shown counts as nearer, so that two people do not keep replacing each other. */
const STAY = 0.7;
interface Seen { look: Look; x: number; z: number; see: number; unsee: number; now: boolean; pose: Pose }

const rooms = new Set<CampusRoom>();
/** For the inspector. */
export const playerRows = (): PlayerRow[] => [...rooms].flatMap(r => r.rows());
/** A new version is ready: write everybody down, then send them over. From here on nothing moves in this one. */
export const handOver = (tell = true) => [...rooms].reduce((n, r) => n + r.handOver(tell), 0);
/** For the front door: is there a campus to walk in? */
export const ready = () => rooms.size > 0;
/** For the owner, in the inspector. */
export const chatDesk = (): ChatDesk => [...rooms].map(r => r.chat.desk())[0] ?? { reports: [], muted: [] };
export const respectDesk = (): RespectDesk => [...rooms].map(r => r.respect.desk())[0] ?? { reports: [], breaks: [] };
export const forgive = (n: number) => [...rooms].map(r => r.respect.forgive(n)).some(Boolean);
export const judgeChat = (what: 'remove' | 'mute' | 'allow' | 'keep', n: number) => [...rooms].map(r => r.chat[what](n)).some(Boolean);
export const banVoice = (id: number) => { for (const r of rooms) r.voice.ban(id); };

export class CampusRoom extends Room {
  maxClients = MAX_PLAYERS + 50; // the real limit is in onAuth, so that whoever is refused is counted in the log
  autoDispose = false;
  maxMessagesPerSecond = 150; // 20 inputs, and short bursts while voices connect
  patchRate = null; // positions go out as snapshots, one per player, with only what is near that player
  private players = new Map<string, Player>();
  private readonly campus = createCampusRoomWorld();
  readonly voice = createVoice(id => {
    for (const p of this.players.values()) if (p.look.id == id) return { id, name: p.look.name!, body: p.body, send: m => p.client.send('v', m) };
  });
  readonly chat = createChat({ file: DATA + '/chat.json', places: new Set([...doors.map(d => d.key), ...CHAT_SPOTS]), match: key => this.circle.playing(key), onRude: key => { const id = this.players.get(key)?.look.id, n = this.respect.rude(key); log('warned', { id, n }); }, onReport: (by, about, why) => this.reported(by, about, why, 'chat') });
  readonly respect = createRespect({ file: DATA + '/breaks.json', ...(TEST_BREAK && { seconds: TEST_BREAK }), out: (key, why) => { const p = this.players.get(key)!; log('break', { id: p.look.id, why }); this.gone(key); p.client.leave(4003); } });
  private crowd: Npc[] = [];
  private guards!: ReturnType<typeof createGuards>;
  private service!: ReturnType<typeof createService>;
  /** The plates every phone knows. */
  private served = '[]';
  private dogs!: ReturnType<typeof createDogs>;
  private fleet!: Fleet;
  private eaters: Customer[] = [];
  private circle!: ReturnType<typeof createCircle>;
  private tables!: ReturnType<typeof createTables>;
  private bikes = createBikes(this.campus.world, bikeStands(doors));
  private times = openRecords();
  private races = createRaces(this.campus.world, COURSES, seeded(42195), () => ++this.ids, {
    records: this.times,
    free: key => { const p = this.players.get(key); return !!p && !p.f.down && !inRoom(p.body.z) && !this.seated(key) && !this.bouts.busy(key); },
    prepare: (key, bike) => { const p = this.players.get(key)!; this.standUp(p); this.bikes.getOff(p.body); this.runs.race(p.run, bike ? 'ride' : 'run'); Object.assign(p.f, { move: -1, aim: null, kx: 0, kz: 0 }); for (const o of this.players.values()) if (o.f.aim?.body == p.body) o.f.aim = null; },
    onResult: results => { for (const r of results) { log('race', { id: r.id, course: r.course, laps: r.laps, bike: r.bike, seconds: r.seconds, place: r.place, of: r.of }); const p = this.players.get(r.key); if (p) this.runs.raced(p.run, r.seconds, { course: COURSES.find(c => c.id == r.course)!.name, place: r.place, of: r.of }); } },
  });
  /** The organised fights in the arena. */
  private scores = openPlayers();
  /** Who started the fight that is on: also whoever closed the game in the middle counts. */
  private boxers = new Map<string, string>();
  private called = -Infinity;
  private bouts = createBouts({
    free: key => { const p = this.players.get(key); return !!p && !inRoom(p.body.z) && !this.seated(key) && !this.races.busy(key); },
    prepare: key => { const p = this.players.get(key)!; this.boxers.set(key, p.who); this.standUp(p); this.bikes.getOff(p.body); this.races.leave(key); p.queue = []; Object.assign(p.f, { move: -1, aim: null, kx: 0, kz: 0, cool: 0 }); },
    heal: (key, go) => { const p = this.players.get(key); if (!p) return; if (p.f.down) this.rescue.forget(p.body); p.rise = 0; revive(p.f); if (go) p.f.safe = 0; },
    hp: key => this.players.get(key)?.f.hp ?? 0,
    onOpen: (mode, name) => {
      log('bout open', { mode, online: this.players.size });
      if (this.tick - this.called < CALL_EVERY) return;
      this.called = this.tick;
      for (const [key, p] of this.players) if (!this.busy(key) && !this.seated(key) && !this.atRing(p)) p.client.send('e', { call: [mode, name] } satisfies BoutNews);
    },
    onResult: (mode, all) => {
      const people = all.map(r => ({ ...r, player: this.boxers.get(r.key) ?? '' }));
      this.boxers.clear();
      let counts = false;
      try { counts = people.every(r => r.player) && this.scores.fought(people); } catch (e) { this.onUncaughtException(e as Error, 'scores'); }
      if (counts) for (const p of this.players.values()) if (this.atRing(p)) this.tellBoard(p);
      log('bout', { counts, mode, people: all.map(r => ({ id: r.id, side: r.side, won: r.won, kos: r.kos, outs: r.outs })) });
    },
  });
  private rescue = createRescue(this.campus.world, roads, seeded(118), () => ++this.ids);
  private helpLook = new Map<number, Look>();
  /** Jerya: runs and rides that are being measured. */
  private runs = createRuns(activities);
  private riderLook = new Map<number, Look>();
  private loop?: NodeJS.Timeout;
  private ids = 0;
  /** New players, to start each a little beside the last one. Not their id: that also counts dogs, riders and computer players. The tests know this order: 3.2 west, on the spot, 1.6 east... */
  private arrived = 3;
  private tick = 0;
  private clockMin = TEST_CLOCK;
  private rand = seeded(20261230);
  /** Players on their feet, who others walk around. */
  private standing: Rider[] = [];
  private actors: Seen[] = [];
  private extras: Seen[] = [];
  private quiet = 0;
  private over = false;
  private diary?: NodeJS.Timeout;

  onCreate() {
    rooms.add(this);
    const { world } = this.campus;
    const before = lastTime();
    if (before) { this.clockMin = before.clock; this.ids = before.ids; }
    this.onMessage('n', (client: Client, t: unknown) => { if (typeof t == 'number') client.send('n', t); });
    this.onMessage('p', (client: Client, m: unknown) => { const p = this.players.get(client.sessionId); if (p) p.perf = parsePerf(m); });
    this.onMessage('l', (client: Client, m: unknown) => {
      const p = this.players.get(client.sessionId), l = parseLoad(m);
      if (p && l && !p.loaded) { p.loaded = true; p.most = SEEN_BY_WEAK[l.quality] ?? MAX_SEEN; addLoad(p.look.name!, l); log('device', { id: p.look.id, device: l.device, screen: l.screen, quality: l.quality, download: l.download, picture: l.picture }); }
    });
    this.onMessage('v', (client: Client, raw: unknown) => {
      const p = this.players.get(client.sessionId), m = parseVoice(raw);
      if (p && m) this.voice.message({ id: p.look.id, name: p.look.name!, body: p.body, send: n => client.send('v', n) }, m);
    });
    this.onMessage('z', (client: Client, raw: unknown) => {
      const p = this.players.get(client.sessionId), m = parseRespect(raw), about = m && [...this.players].find(([, o]) => o.look.id == m[1]);
      if (p && m && about && !this.over && this.voice.heard(p.look.id, m[1])) this.reported(client.sessionId, about[0], m[2], 'voice');
    });
    this.onMessage('x', (client: Client, raw: unknown) => { if (!this.over) this.chat.message(client.sessionId, raw); });
    this.crowd = createCrowd(world, places, this.rand, () => ++this.ids);
    this.dogs = createDogs(world, this.rand, () => ++this.ids);
    let staff = 0;
    this.service = createService(restaurants, () => --staff); // numbers of their own, below zero: a new restaurant must not shift those of the players
    this.guards = createGuards(world, this.rand, this.crowd.flatMap(c => c.keeps ?? []));
    this.eaters = this.crowd.filter(c => c.look.kind == 'student').map(c => Object.assign(c.body, { npc: true }));
    this.fleet = createFleet(world, this.rand, () => ++this.ids, RIDERS);
    this.circle = createCircle(this.rand, () => ++this.ids, { players: WOLF_BOTS, animator: ANIMATOR });
    this.tables = createTables(this.rand, () => ++this.ids, { games: GAMES, players: WOLF_BOTS, broke: (e, game) => this.onUncaughtException(e as Error, `table: ${game}`) });
    this.onMessage('a', (client, raw) => {
      const p = this.players.get(client.sessionId), m = parseDress(raw);
      if (!p || !m || this.tick - p.dressed < TICK_RATE) return; // at most once a second: everybody around has to redraw them
      p.dressed = this.tick;
      p.look = { ...p.look, hj: p.look.g == 'f' ? m[0] : 0, av: m[1] };
      for (const o of this.players.values()) o.sees.delete(p.look.id); // sends the new look with the next snapshot
    });
    this.onMessage('g', (client: Client, raw: unknown) => {
      const p = this.players.get(client.sessionId), m = parseWolf(raw);
      if (p && m && !p.f.down && p.body.bike < 0 && p.bench < 0 && !this.busy(client.sessionId) && !this.tables.has(client.sessionId)) this.circle.message(client.sessionId, { id: p.look.id, name: p.look.name!, body: p.body }, m);
    });
    this.onMessage('t', (client: Client, raw: unknown) => {
      const p = this.players.get(client.sessionId), m = parseTable(raw), had = this.tables.has(client.sessionId);
      if (!p || !m || (!had && (p.f.down || p.f.move >= 0 || p.body.bike >= 0 || p.bench >= 0 || p.body.jh > 0 || inRoom(p.body.z) || this.circle.has(client.sessionId) || this.busy(client.sessionId)))) return;
      this.tables.message(client.sessionId, { id: p.look.id, name: p.look.name!, body: p.body }, m);
      if (!had) p.f.kx = p.f.kz = 0;
    });
    this.onMessage('r', (client: Client, raw: unknown) => {
      const p = this.players.get(client.sessionId), m = parseRace(raw);
      if (p && m) this.races.message(client.sessionId, { id: p.look.id, name: p.look.name!, body: p.body }, m);
    });
    this.onMessage('e', (client: Client, raw: unknown) => {
      const p = this.players.get(client.sessionId), m = parseBout(raw);
      if (p && m?.[0] == 'board') { if (this.tick - p.asked >= TICK_RATE) { p.asked = this.tick; this.tellBoard(p); } }
      else if (p && m) this.bouts.message(client.sessionId, { id: p.look.id, name: p.look.name!, body: p.body }, m);
    });
    this.onMessage('f', (client: Client, move: unknown) => {
      const p = this.players.get(client.sessionId);
      if (!p || typeof move != 'number' || p.body.bike >= 0 || p.bench >= 0 || inRoom(p.body.z) || this.seated(client.sessionId) || this.races.busy(client.sessionId)) return;
      const key = client.sessionId, fights = this.bouts.busy(key);
      if (fights ? this.bouts.held(key) : !BRAWL && (this.bouts.running || !inArena(p.body))) return;
      kick(p, move, [...this.players].filter(([k, o]) => fights ? this.bouts.against(key, k) : !this.seated(k) && !this.busy(k) && (BRAWL || inArena(o.body))).map(([, o]) => o));
    });
    this.onMessage('b', (client: Client) => {
      const p = this.players.get(client.sessionId);
      if (!p || p.bench >= 0 || this.tick - p.used < USE_EVERY || p.f.down || p.f.move >= 0 || p.body.jh > 0 || inRoom(p.body.z) || this.seated(client.sessionId) || this.busy(client.sessionId)) return;
      if (p.body.bike >= 0 ? this.bikes.getOff(p.body) : this.bikes.getOn(p.body, p.look.id)) p.used = this.tick;
    });
    this.onMessage('k', (client: Client, id: unknown) => {
      const p = this.players.get(client.sessionId), item = vendingItem(id);
      const s = item ?? SNACKS.find(s => s.id === id);
      if (!p || !s || p.eat > 0 || p.f.down || p.f.move >= 0 || p.body.bike >= 0 || p.bench >= 0 || this.seated(client.sessionId) || this.busy(client.sessionId) ||
        (item ? !atWaterMachine(doors, p.body) : !kioskOpen(this.clockMin) || !atKiosk(KIOSK, p.body, 0.6))) return;
      p.eat = EAT_EVERY;
      p.snack = item ? 0 : EATING[s.id];
      p.f.hp = Math.min(HEALTH, p.f.hp + s.hearts);
      client.send('k', s.id);
    });
    this.onMessage('q', (client: Client, dish: unknown) => {
      const p = this.players.get(client.sessionId), of = p && !p.f.down ? atCounter(doors, restaurants, p.body, 0.6) : -1;
      if (of >= 0 && Number.isInteger(dish) && this.service.order(client.sessionId, of, dish as number)) log('meal', { id: p!.look.id, at: restaurants[of].key, dish: restaurants[of].menu[dish as number].name });
    });
    this.onMessage('c', (client: Client) => {
      const p = this.players.get(client.sessionId);
      if (!p || this.tick - p.used < USE_EVERY || p.f.down || p.f.move >= 0 || p.body.jh > 0 || p.body.bike >= 0 || this.seated(client.sessionId) || this.busy(client.sessionId)) return;
      p.used = this.tick;
      if (p.bench >= 0) return this.standUp(p);
      const i = freeSpot(p.body, [...this.players.values()].map(o => o.bench), BENCH_REACH + 0.6, seats); // the phone draws you a little behind or ahead
      if (i < 0) return;
      p.bench = i;
      Object.assign(p.body, { x: seats[i].x, z: seats[i].z, ry: seats[i].ry, sp: 0, vy: 0 });
      p.f.kx = p.f.kz = 0;
    });
    this.onMessage('h', (client: Client) => {
      const p = this.players.get(client.sessionId);
      // no ambulance and no delivery finds the way inside: nobody fights there, and an order is waited for outside
      if (!p || this.tick - p.used < USE_EVERY || p.f.down || p.f.move >= 0 || p.order || p.body.bike >= 0 || p.bench >= 0 || this.seated(client.sessionId) || this.busy(client.sessionId)) return;
      const to = throughDoor(doors, p.body.x, p.body.z);
      if (!to || (to.room >= 0 && this.intrudes(p))) return;
      p.used = this.tick;
      Object.assign(p.body, { x: to.x, z: to.z, ry: to.ry, sp: 0, jh: 0, vy: 0 });
      if (to.room < 0) world.bump(p.body, BODY);
      p.f.kx = p.f.kz = 0;
      log('door', { id: p.look.id, door: to.room < 0 ? 'out' : doors[to.room].key });
    });
    this.onMessage('ef', (client: Client, raw: unknown) => {
      const p = this.players.get(client.sessionId), m = parseEnsiaFixture(raw);
      if (this.over || !p || !m || p.f.down || p.bench >= 0 || p.body.jh > 0 || this.tick - p.used < USE_EVERY) return;
      const [kind, id, on] = m, { doors, fixtures } = this.campus;
      if (!inEnsia(doors, p.body) || (kind === 'door' ? fixtures.doors : fixtures.lights)[id] === on) return;
      const occupants = [...this.players.values(), ...this.crowd].map(player => player.body);
      if (!toggleEnsiaFixture(doors, fixtures, p.body, { kind, id }, occupants)) return;
      p.used = this.tick;
      if (kind === 'door') applyEnsiaDoorSolids(doors, fixtures);
    });
    this.onMessage('y', (client: Client, m: unknown) => { const p = this.players.get(client.sessionId); if (p) this.runs.message(p.run, m); });
    this.onMessage('o', (client: Client, id: unknown) => {
      const p = this.players.get(client.sessionId);
      if (!p || p.order || inRoom(p.body.z) || this.busy(client.sessionId) || this.tables.has(client.sessionId) || typeof id != 'string' || !ITEMS.some(i => i.id == id)) return;
      const rider = this.fleet.order(p.body);
      if (rider) p.order = { item: id, rider };
    });
    this.onMessage('i', (client: Client, m: unknown) => {
      const p = this.players.get(client.sessionId), i = parseInput(m);
      if (p && i && i[0] > (p.queue.at(-1)?.[0] ?? p.ack) && p.queue.length < TICK_RATE) p.queue.push(i);
    });
    this.diary = setInterval(() => {
      if (!this.over) { this.chat.tidy(); this.respect.tidy(); this.voice.tidy(); }
      const rows = this.rows();
      if (rows.length) log('minute', { ...stepTime(), memory: Math.round(process.memoryUsage().rss / 1048576), players: rows.map(r => ({ id: r.id, name: r.name, ping: Math.round(r.ping), fps: Math.round(r.perf?.fps ?? -1), slow: Math.round(r.perf?.slow ?? -1), level: r.perf?.level ?? -1, kbs: r.out, waiting: r.waiting, sees: r.seesPeople, voice: r.voice })) });
    }, LOG_EVERY * 1000);
    // Own loop on purpose: with patchRate = null, Colyseus runs a second timer on the room clock,
    // and setFixedTimestep then loses most of the elapsed time (about 4 steps a second instead of 20).
    let last = performance.now(), due = 0;
    this.loop = setInterval(() => {
      const now = performance.now();
      due = Math.min(due + now - last, MAX_CATCH_UP * STEP * 1000);
      last = now;
      for (; due >= STEP * 1000; due -= STEP * 1000) try {
        const t = performance.now();
        measure('Whole step', () => this.step());
        const ms = performance.now() - t;
        if (ms > STEP * 1000 && now > this.quiet) { this.quiet = now + 10000; log('slow', { ms: Math.round(ms), part: slowest(), online: this.players.size }); }
      } catch (e) { this.onUncaughtException(e as Error, 'step'); }
    }, 10);
  }

  save() {
    if (this.over) return; // the new version has them now
    saveSeats(this.clockMin, this.ids, Object.fromEntries([...this.players.values()].map(p => [p.ticket, { look: p.look, at: [p.body.x, p.body.z, p.body.ry], ...this.health(p), ...(p.order && { item: p.order.item }), ...(this.voice.state(p.look.id) == 'removed' && { silenced: true as const }), run: this.runs.keep(p.run), who: this.chat.whoOf(p.client.sessionId), strikes: this.respect.keep(p.client.sessionId) } satisfies Seat])));
    this.chat.save();
  }

  /** Returns how many players are still here. tell false: the server stops, and the phones notice by themselves. */
  handOver(tell: boolean) {
    if (this.over) return this.players.size;
    this.save();
    this.over = true;
    log('handover', { online: this.players.size });
    if (tell) this.broadcast('u', 1);
    return this.players.size;
  }

  onDispose() { clearInterval(this.loop); clearInterval(this.diary); this.times.close(); this.scores.close(); rooms.delete(this); }

  rows(): PlayerRow[] {
    const now = performance.now();
    return [...this.players.values()].map(p => {
      const s = (p.client as any).ref?._socket, out = s?.bytesWritten ?? 0, got = s?.bytesRead ?? 0, b = p.bytes, dt = now - b[0]; // any: the plain socket under Colyseus, only to count bytes
      if (dt > 900) p.bytes = [now, out, got, Math.max(0, (out - b[1]) / dt), Math.max(0, (got - b[2]) / dt)]; // bytes per ms = KB/s
      return { id: p.look.id, name: p.look.name!, ping: p.perf?.ping ?? -1, perf: p.perf, waiting: p.queue.length, seesPeople: p.sees.size, out: Math.round(p.bytes[3] * 10) / 10, in: Math.round(p.bytes[4] * 10) / 10, minutes: Math.round((now - p.since) / 6e4), voice: this.voice.state(p.look.id) };
    });
  }

  onAuth(_c: Client, o: unknown, from: AuthContext): JoinOptions & { address: string } {
    const j = parseJoin(o);
    if (!j) throw new ServerError(400, 'Bad join request');
    if (j.v !== PROTOCOL_VERSION) throw new ServerError(426, 'The game was updated. Reload the page.');
    const busy = stepTime().step > TOO_BUSY;
    if (this.players.size >= MAX_PLAYERS || (busy && this.players.size > 20)) { log('full', { online: this.players.size, busy }); throw new ServerError(503, 'No seat is free now.'); }
    const address = from.headers.get('x-forwarded-for') ?? from.ip ?? '', rest = this.respect.refused(j.dev, j.name, address);
    if (rest) throw new ServerError(ON_BREAK, `${rest.seconds} ${rest.why}`);
    return { ...j, address };
  }

  onJoin(client: Client, _o: unknown, j: JoinOptions & { address: string }) {
    const ticket = randomBytes(18).toString('base64url'), twin = [...this.players].find(([, p]) => p.ticket == j.from), before = twin?.[1];
    let from = '';
    let seat: Seat | null = null, table = -1;
    if (twin) { // the same phone, back before its old line was given up
      const [key, p] = twin;
      from = key;
      if (this.tables.has(key)) table = tableNear(p.body);
      seat = { look: p.look, at: [p.body.x, p.body.z, p.body.ry], ...this.health(p, key), ...(p.order && { item: p.order.item }), run: this.runs.keep(p.run) };
      p.client.leave(4001);
    } else if (j.from) {
      const s = takeSeat(j.from);
      if (s) { seat = s.seat; if (this.players.size == 0) this.clockMin = s.clock; }
    }
    const home = Object.keys(RESIDENCES).find(n => RESIDENCES[+n].g == j.g && RESIDENCES[+n].schools.includes(j.sch))!;
    const [x, z, ry] = seat ? seat.at : TEST_SPAWN ? [TEST_SPAWN[0], TEST_SPAWN[1], 0] : places.spawn[home], id = seat?.look.id ?? ++this.ids, side = seat ? 0 : [0, 1.6, -1.6, 3.2, -3.2][++this.arrived % 5];
    const body = onFoot({ x: x + Math.cos(ry) * side, z: z - Math.sin(ry) * side, ry, sp: 0, jh: 0, vy: 0 });
    this.campus.world.bump(body, BODY);
    const run = this.runs.join({ id, name: () => me.look.name!, at: () => ({ x: body.x, z: body.z, h: this.campus.world.height(body.x, body.z), bike: body.bike >= 0, out: me.f.down ? 'down' : inRoom(body.z) ? 'inside' : null }), send: m => me.client.send('y', m) }, seat?.run);
    this.players.set(client.sessionId, { who: this.scores.who(j.acc) ?? phoneKey(j.dev ?? ticket), asked: 0, rise: 0, run, ticket, f: fighter(), look: { id, kind: 'player', seed: id * 7919, name: freeName(decent(seat?.look.name ?? j.name), [...this.players].filter(([key]) => key != from).map(([, p]) => p.look.name!)), g: j.g, sch: j.sch, hj: j.hj, av: j.av }, dressed: 0, used: 0, bench: -1, eat: 0, snack: 0, body, client, order: null, queue: [], ack: 0, credit: BURST, idle: 0, sees: new Set(), again: true, perf: null, loaded: false, most: MAX_SEEN, since: performance.now(), bytes: [performance.now(), 0, 0, 0, 0] });
    const me = this.players.get(client.sessionId)!;
    if (from) { // still in the same race, then the old line is given up
      me.run.racing = before!.run.racing;
      this.races.swap(from, client.sessionId, { id, name: me.look.name!, body: me.body });
      if (this.boxers.has(from)) { this.boxers.delete(from); this.boxers.set(client.sessionId, me.who); }
      this.bouts.swap(from, client.sessionId, { id, name: me.look.name!, body: me.body });
      this.gone(from);
    }
    // coming back is no new start: not safe again, no second meal. The same fighter, so a kick on its way still lands
    if (before) Object.assign(this.players.get(client.sessionId)!, { f: Object.assign(before.f, { move: -1, aim: null }), eat: before.eat, snack: before.snack, used: before.used, rise: before.rise });
    client.send('w', { id, seed: id * 7919, spawn: [body.x, body.z, ry], ticket, ...(BRAWL && { brawl: 1 as const }), ...(inEnsia(this.campus.doors, body) && { ensia: packEnsiaFixtures(this.campus.fixtures) }) } satisfies Welcome);
    this.chat.enter(client.sessionId, { id, name: this.players.get(client.sessionId)!.look.name!, address: j.address, ticket, from: j.from, who: seat?.who, send: m => this.players.get(client.sessionId)?.client.send('x', m) });
    this.respect.enter(client.sessionId, { id, name: me.look.name!, device: j.dev ?? ticket, address: j.address, before: seat?.strikes, send: m => this.players.get(client.sessionId)?.client.send('z', m) });
    if (seat) {
      const p = this.players.get(client.sessionId)!, rider = seat.item ? this.fleet.order(p.body) : null;
      if (!this.bouts.busy(client.sessionId)) p.f.hp = seat.hp;
      if (rider) p.order = { item: seat.item!, rider };
      if (seat.down) { p.f.down = true; this.rescue.call(p.body); }
      if (seat.silenced) this.voice.ban(id);
    }
    if (table >= 0) this.tables.message(client.sessionId, { id, name: this.players.get(client.sessionId)!.look.name!, body }, ['join', table]); // back on the same stool
    console.log(`+ player ${id} (${this.players.size} online)`);
    log('join', { id, name: this.players.get(client.sessionId)!.look.name, online: this.players.size, ...(seat && { again: 1 }) });
  }

  async onDrop(client: Client) {
    const p = this.players.get(client.sessionId);
    if (p) { p.queue = []; p.body.sp = p.body.v = 0; this.tables.lost(client.sessionId, true); this.bouts.lost(client.sessionId, true); log('drop', { id: p.look.id, ping: Math.round(p.perf?.ping ?? -1) }); }
    try { await this.allowReconnection(client, RECONNECT_SECONDS); } catch { /* did not come back: onLeave removes them */ }
  }

  onReconnect(client: Client) {
    const p = this.players.get(client.sessionId);
    if (p) { p.client = client; p.sees.clear(); p.again = true; this.tables.lost(client.sessionId, false); this.bouts.lost(client.sessionId, false); this.voice.again(p.look.id); this.runs.again(p.run); this.chat.again(client.sessionId); log('back', { id: p.look.id }); }
  }

  onLeave(client: Client) { if (this.players.has(client.sessionId)) this.gone(client.sessionId); }

  private reported(by: string, about: string, why: string, where: 'voice' | 'chat') {
    const id = this.players.get(about)?.look.id, from = this.players.get(by)?.look.id;
    if (this.respect.report(by, about, why, where)) log('reported', { id, by: from, why, where });
  }

  private gone(key: string) {
    const p = this.players.get(key);
    this.circle.forget(key);
    this.bouts.forget(key);
    this.races.leave(key);
    this.tables.forget(key);
    this.chat.leave(key);
    this.respect.leave(key);
    this.players.delete(key);
    this.service.forget(key);
    if (p) { this.bikes.getOff(p.body); this.runs.leave(p.run); }
    if (p) { this.voice.forget(p.look.id); this.rescue.forget(p.body); log('leave', { id: p.look.id, minutes: Math.round((performance.now() - p.since) / 6e4), online: this.players.size }); }
    if (p) console.log(`- player ${p.look.id} (${this.players.size} online)`);
  }

  onUncaughtException(e: Error, where: string) { if (where == 'onAuth' && e?.cause instanceof ServerError) return; /* refused with a reason, which the phone shows */ console.error('room error in', where, e); log('error', { where, message: e?.message, stack: e?.stack?.split('\n').slice(0, 4).join(' | ') }); }

  private step() {
    if (this.over) return;
    const { world } = this.campus;
    this.tick++;
    this.clockMin = (this.clockMin + STEP * MINUTES_PER_SECOND) % 1440;
    if (this.tick % SAVE_EVERY == 0) this.save();
    if (!this.players.size) return; // nobody to show the world to
    this.standing = [...this.players].filter(([key, p]) => !p.f.down && p.bench < 0 && p.body.bike < 0 && !this.seated(key) && !this.races.busy(key)).map(([, p]) => p.body);
    measure('Players walk', () => { for (const [key, p] of this.players) {
      if (this.seated(key) || p.f.down || p.bench >= 0 || leaping(p.f) || this.races.held(key) || this.bouts.held(key)) this.sit(p); else this.move(p, this.races.busy(key) ? NOBODY : this.standing);
      const held = (p.f.kx || p.f.kz) && inArena(p.body);
      recover(world, p);
      if (this.bouts.busy(key)) ropes(p.body);
      else if (this.bouts.running && !inRoom(p.body.z)) keepOut(p.body);
      else if (held && !inArena(p.body)) ropes(p.body);
      if (p.rise > 0 && (p.rise = Math.max(0, p.rise - STEP)) == 0 && p.f.down) { revive(p.f); log('up', { id: p.look.id }); }
      p.eat = Math.max(0, p.eat - STEP);
    } });
    for (const p of this.players.values()) this.land(p);
    measure('Races', () => this.races.step());
    measure('Arena', () => this.bouts.step());
    measure('Loup-Garou', () => this.circle.step());
    measure('Tables', () => this.tables.step());
    const bodies = [...this.players.values()].map(p => p.body);
    measure('Students and guards', () => { this.watch(); stepCrowd(world, this.crowd, this.rand, bodies); });
    measure('Dogs', () => this.stray());
    for (const { rider, to } of measure('Delivery riders', () => this.fleet.step(STEP, this.eaters, bodies))) {
      const p = [...this.players.values()].find(p => p.body == to);
      if (p?.order?.rider == rider) { p.client.send('d', { item: p.order.item, rider: rider.id } satisfies Delivered); p.order = null; }
    }
    for (const v of measure('Ambulances', () => this.rescue.step(STEP, bodies))) {
      const p = [...this.players.values()].find(p => p.body == v);
      if (p) { revive(p.f); log('up', { id: p.look.id }); }
    }
    for (const [key, p] of this.players) if (p.run.racing && !this.races.busy(key)) this.runs.raced(p.run, 0, null);
    measure('Jerya', () => this.runs.step());
    for (const id of this.helpLook.keys()) if (![...this.rescue.cars, ...this.rescue.medics, ...this.rescue.nurses].some(c => c.id == id)) this.helpLook.delete(id);
    for (const p of this.players.values()) if (p.order && !this.fleet.riders.includes(p.order.rider)) p.order = null;
    for (const id of this.riderLook.keys()) if (!this.fleet.riders.some(r => r.id == id)) this.riderLook.delete(id);
    if (this.tick % TICK_RATE == 0) this.bikes.tidy(1, bodies);
    this.tellBikes();
    measure('Restaurants', () => this.serve());
    if (this.tick % 5 == 0) { measure('Who hears whom', () => this.voice.step()); this.chat.step(); }
    if (this.tick % TICK_RATE == 0 && this.players.size > 1) this.broadcast('m', [...this.players.values()].map(p => { const b = onMap(doors, p.body); return [p.look.id, p.look.name!, Math.round(b.x), Math.round(b.z)]; }) satisfies Roster);
    measure('Send to phones', () => { this.stage(); for (const [key, p] of this.players) {
      p.client.send('s', this.snapshot(p));
      const g = this.tick % 4 == 0 || p.again ? this.circle.news(key, p.again) : null;
      if (g) p.client.send('g', g);
      const r = this.tick % 4 == 0 || p.again ? this.races.news(key, p.again) : null;
      if (r) p.client.send('r', r);
      const e = this.tick % 4 == 0 || p.again ? this.bouts.news(key, this.atRing(p), p.again) : null;
      if (e) p.client.send('e', e satisfies BoutNews);
      const t = this.tables.news(key, p.again);
      if (t) p.client.send('t', t);
      p.again = false;
    } });
  }

  /** The phone only says that it kicks. Here is decided whom the foot reaches. */
  private land(p: Player) {
    const move = p.f.move, r = strike(this.campus.world, p), v = r && [...this.players].find(([, o]) => o.f == r.hit.f);
    if (!r || !v) return;
    this.struck(v[1], p.look.id, move, r.out, this.bouts.busy(v[0]));
    if (r.out) this.bouts.out(v[0], [...this.players].find(([, o]) => o == p)?.[0]);
  }

  /** The residence of the other girls or boys this player is in, 0 for none. */
  private intrudes(p: Player): number {
    const n = inRoom(p.body.z) ? 0 : this.campus.world.residenceAt(p.body.x, p.body.z)?.n ?? 0;
    return n && !mayEnter(n, p.look.g) ? n : 0;
  }

  /** The guards at the gates run after whoever must not be there. Nobody is hit on the ground, nor just after the ambulance. */
  private watch() {
    for (const [key, p] of this.players) if (this.races.busy(key) && this.intrudes(p)) this.races.leave(key, 'away');
    const inside = [...this.players.values()].flatMap(p => { const n = p.f.down || p.f.safe > 0 ? 0 : this.intrudes(p); return n ? [{ body: p.body, n, p }] : []; });
    for (const { guard, to } of this.guards.step(STEP, inside)) {
      const v = inside.find(i => i.body == to)!.p, by = this.crowd.find(c => c.keeps == guard)!.look.id;
      if (!v.f.down) this.struck(v, by, BY_BAT, harm(v.f, to.x - guard.body.x, to.z - guard.body.z, BAT));
    }
  }

  /** The dogs. They leave alone whoever lies on the ground, just came, sits in the circle or on a bench, races, or is indoors. */
  private stray() {
    const out = [...this.players].filter(([key, p]) => !p.f.down && !inRoom(p.body.z) && !this.seated(key) && !this.busy(key)).map(([, p]) => ({ p, body: p.body, bite: p.f.safe <= 0 && p.bench < 0 && p.body.jh < 0.8 }));
    for (const { dog, to } of this.dogs.step(STEP, out)) { const v = out.find(o => o.body == to)!.p; this.struck(v, dog.id, BY_DOG, harm(v.f, to.x - dog.body.x, to.z - dog.body.z, BITE)); }
  }

  private struck(v: Player, by: number, move: number, out: boolean, bout = false) {
    this.bikes.getOff(v.body); // knocked off
    this.standUp(v);
    for (const o of this.players.values()) if (Math.hypot(o.body.x - v.body.x, o.body.z - v.body.z) < SEE) o.client.send('f', [by, v.look.id, v.f.hp, move] satisfies HitNews);
    if (!out) return;
    v.body.sp = v.body.jh = v.body.vy = 0; // lies on the ground, also when hit on a wall or in a jump
    const ring = move >= 0 && !BRAWL;
    if (bout) v.rise = 0; else if (ring) v.rise = COUNT_OUT; else this.rescue.call(v.body); // in a fight they wait for the next round
    log('out', { id: v.look.id, ...((ring || bout) && { ring: true }), by: move == BY_BAT ? 'guard' : move == BY_DOG ? 'dog' : by });
  }

  /** In a race or in an organised fight: nothing else at the same time. */
  private busy(key: string) { return this.races.busy(key) || this.bouts.busy(key); }
  private tellBoard(p: Player) { try { p.client.send('e', { board: this.scores.board(p.who) } satisfies BoutNews); } catch (e) { this.onUncaughtException(e as Error, 'board'); } }
  private atRing(p: Player) { return Math.hypot(p.body.x - ARENA.x, p.body.z - ARENA.z) < RING_SIDE; }
  /** What is kept of somebody's health. Whoever was knocked out in the ring needs no ambulance when they come back. */
  private health(p: Player, key = p.client.sessionId) { const ring = p.rise > 0 || this.bouts.busy(key); return { hp: ring ? HEALTH : p.f.hp, down: p.f.down && !ring }; }

  private standUp(p: Player) {
    if (p.bench < 0) return;
    Object.assign(p.body, beforeBench(seats[p.bench]));
    p.bench = -1;
  }

  /** Few and rarely moved, so every phone knows all of them. The moving ones are drawn under their rider. */
  private tellBikes() {
    const all = this.bikes.changed(), list = () => this.bikes.bikes.map(b => [Math.round(b.x * 100), Math.round(b.z * 100), Math.round((b.ry % 6.2832) * 1000), b.by]) satisfies BikeState[];
    if (all) this.broadcast('b', list());
    else for (const p of this.players.values()) if (p.again) p.client.send('b', list());
  }

  /** The waiters bring what was ordered. Online the food is on the house. */
  private serve() {
    for (const { who, of, dish, what } of this.service.step(STEP, who => (this.players.get(who)?.bench ?? -1) - BENCH_SPOTS.length)) {
      const p = this.players.get(who);
      if (p && what == 'served') p.f.hp = Math.min(HEALTH, p.f.hp + DISHES[restaurants[of].menu[dish].look].hearts);
    }
    const plates: PlatesMsg = this.service.plates(), s = JSON.stringify(plates);
    if (s != this.served) { this.served = s; this.broadcast('q', plates); }
    else for (const p of this.players.values()) if (p.again) p.client.send('q', plates);
  }

  private helper(id: number, kind: 'ambulance' | 'medic' | 'nurse'): Look {
    let l = this.helpLook.get(id);
    if (!l) this.helpLook.set(id, l = { id, kind, seed: id * 7919 });
    return l;
  }

  private lookOf(c: Courier): Look {
    let l = this.riderLook.get(c.id);
    if (!l) this.riderLook.set(c.id, l = { id: c.id, kind: 'courier', seed: c.id * 7919 });
    return l;
  }

  /** In the Loup-Garou circle or at a table: no walking, no fights, no bikes. */
  private seated(key: string) { return this.circle.has(key) || this.tables.has(key); }

  /** In the circle and on a bench nobody walks: what the stick says is thrown away. */
  private sit(p: Player) {
    p.ack = p.queue.at(-1)?.[0] ?? p.ack;
    p.queue = [];
    p.idle = 0;
    p.body.still = false;
  }

  /** others: whom to walk around. Nobody in a race: everybody sees the others a moment late, and side by side that would shake. */
  private move(p: Player, others: Rider[]) {
    const { world } = this.campus;
    p.credit = Math.min(BURST, p.credit + 1);
    // one input per tick; when some are waiting after a hiccup, use the saved credit to catch up
    for (let n = p.queue.length > 2 ? 2 : 1; n > 0 && p.credit >= 1 && p.queue.length; n--) {
      const [seq, a, l, j] = p.queue.shift()!;
      travel(world, p.body, { a: a / 1000, l: l / 100, j: j == 1 }, others);
      p.ack = seq;
      p.credit--;
      p.idle = 0;
    }
    p.body.still = ++p.idle > 4;
    if (p.body.still) p.body.sp = 0;
    // a phone that says nothing falls all the same: nobody hangs in the air
    if (p.body.still && p.body.jh > 0) travel(world, p.body, { a: 0, l: 0, j: false }, others);
  }

  /** Everybody who can be seen, worked out once for all phones. */
  private stage() {
    const seen = (look: Look, b: { x: number; z: number; ry: number; sp: number; jh?: number; hold?: number }, everyTick: boolean, act?: number, see = SEE): Seen =>
      ({ look, x: b.x, z: b.z, see: see * see, unsee: (see + UNSEE - SEE) ** 2, now: everyTick || (this.tick + look.id) % 2 == 0, pose: pose(look.id, b, act) });
    this.actors = [...this.players].map(([key, o]) => seen(o.look, o.body, true, o.f.down ? ACT.down : o.body.bike >= 0 ? ACT.ride : o.bench >= 0 || this.tables.has(key) ? (this.service.eats(key) ? ACT.dine : ACT.bench) : MOVES[o.f.move]?.act ?? (o.eat > EAT_EVERY - EAT_TIME ? o.snack : undefined)));
    this.extras = [
      ...this.crowd.map(c => seen(c.look, c.body, !!c.keeps?.busy, c.keeps?.act)),
      ...[...this.circle.people, ...this.tables.people].map(c => seen(c.look, c.body, false, c.act)),
      ...this.races.people.map(c => seen(c.look, c.body, true, c.act)),
      ...this.fleet.riders.map(c => seen(this.lookOf(c), c.body, true, c.act)),
      ...this.dogs.dogs.map(d => seen({ id: d.id, kind: 'dog', seed: d.kind }, d.body, true, d.act)),
      ...this.service.waiters.map(w => seen({ id: w.id, kind: 'waiter', seed: w.of }, w.body, true, w.act)),
      ...this.rescue.cars.map(c => seen(this.helper(c.id, 'ambulance'), c, true, c.act, HEAR_SIREN)),
      ...this.rescue.medics.map(m => seen(this.helper(m.id, 'medic'), m.body, true, m.act)),
      ...this.rescue.nurses.map(n => seen(this.helper(n.id, 'nurse'), n.body, true, n.act)),
    ];
  }

  private snapshot(p: Player): Snapshot {
    const add: Look[] = [], del: number[] = [], poses: Pose[] = [], there = new Set<number>(), { x, z } = p.body;
    const inSight = (o: Seen) => { const d = (o.x - x) ** 2 + (o.z - z) ** 2, known = p.sees.has(o.look.id); return d > (known ? o.unsee : o.see) ? -1 : known ? d * STAY : d; };
    const show = (o: Seen) => {
      const known = p.sees.has(o.look.id);
      there.add(o.look.id);
      if (!known) { add.push(o.look); p.sees.add(o.look.id); }
      if (!known || o.now) poses.push(o.pose);
    };
    let near = this.actors.filter(o => o.look != p.look && inSight(o) >= 0);
    if (near.length > p.most) near = near.map(o => [inSight(o), o] as const).sort((a, b) => a[0] - b[0]).slice(0, p.most).map(([, o]) => o);
    near.forEach(show);
    for (const o of this.extras) if (inSight(o) >= 0) show(o);
    for (const id of p.sees) if (!there.has(id)) { p.sees.delete(id); del.push(id); }
    const b = p.body, r = p.order?.rider.body;
    const m = this.service.meal(p.client.sessionId);
    const help = p.f.down ? this.rescue.distance(b) : -1;
    const ensia = inEnsia(this.campus.doors, b) ? { ensia: packEnsiaFixtures(this.campus.fixtures) } : {};
    return { t: this.tick, clock: Math.round(this.clockMin * 10) / 10, online: this.players.size, ack: p.ack, me: [b.x, b.z, b.ry, b.jh, b.vy], p: poses, ...ensia, ...(add.length && { add }), ...(del.length && { del }), ...(p.bench >= 0 && { bench: p.bench }), ...(m && { meal: [m.of, m.dish, MEAL_STATES.indexOf(m.state), m.left] satisfies MealMsg }), ...(b.bike >= 0 && { ride: [b.bike, b.v, b.sr] as RideState }), ...(r && { order: [p.order!.rider.id, Math.round(Math.hypot(r.x - b.x, r.z - b.z))] as [number, number] }), ...((p.f.down || p.f.hp < HEALTH) && { hurt: [p.f.hp, p.f.down ? 1 : 0, p.rise > 0 ? -2 - Math.ceil(p.rise) : help < 0 ? -1 : Math.round(help * 2)] as HurtState }) };
  }
}
