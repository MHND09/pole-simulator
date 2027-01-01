import { newAvatar, packAvatar, parseAvatar, type AvatarCode } from '../avatar.ts';
import type { Plate } from '../sim/restaurant.ts';
import { SPECIALS, goodSetup, type Special, type WolfSetup, type WolfView } from '../sim/wolf.ts';

/** Goes up on every change that an older phone would not understand. */
export const PROTOCOL_VERSION = 20;
export const ROOM = 'campus';
export const PORT = 2567;
/** The same game over https, which phones ask for before they give the microphone. */
export const SECURE_PORT = 2568;
export const TICK_RATE = 20;
/** Units, not metres: 1 unit = 2 m. Someone appears within about 120 m and disappears after 140 m. */
export const SEE = 60, UNSEE = 70;
export const RECONNECT_SECONDS = 30;

export const SCHOOLS = ['ai', 'math', 'cyber', 'nano', 'auto'] as const;
export type School = (typeof SCHOOLS)[number];
export type Gender = 'm' | 'f';

/** What a phone says when it joins. */
/** from: the ticket of an earlier visit, to get the same place back after an update or a crash of the server. */
/** dev: a random key this phone made for itself. It only says that it is the same phone as before. */
/** acc: the secret of a phone that is linked to an account. */
export interface JoinOptions { from?: string; dev?: string; acc?: string; v: number; name: string; g: Gender; sch: School; hj: 0 | 1; av: AvatarCode }
/** One input: number, direction in thousandths of a radian, stick 0-100, jump 0/1. On a bike the direction is that of the stick, 0 = up. */
export type InputMsg = [seq: number, a: number, l: number, j: 0 | 1];

/** How to draw somebody. seed makes every phone draw the same face, hair and clothes. */
export interface Look { id: number; kind: 'player' | 'student' | 'guard' | 'friend' | 'courier' | 'ambulance' | 'medic' | 'nurse' | 'dog' | 'waiter'; /** For a dog: which one. For a waiter: the number of the restaurant. */ seed: number; name?: string; g?: Gender; sch?: School; hj?: 0 | 1; av?: AvatarCode }
/** id, x cm, z cm, facing in thousandths, speed x 10, jump height cm, what they are doing (ACT) */
export type Pose = [id: number, x: number, z: number, ry: number, sp: number, jh: number, act: number];
/** The exact state of your own body after input number ack, so that the phone can replay the rest. */
export type Self = [x: number, z: number, ry: number, jh: number, vy: number];
/** ensia: the six fixture flags, sent with positions when inside the school. */
export interface Snapshot { t: number; clock: number; online: number; ack: number; me: Self; p: Pose[]; add?: Look[]; del?: number[]; order?: OrderState; hurt?: HurtState; ride?: RideState; bench?: number; meal?: MealMsg; ensia?: number }
/** 'k' from the phone: the id of a snack at the kiosk. 'k' back: the same id, once it was handed over. */
/** 'c' from the phone: on the bench in front of me, or up again. bench in the snapshot: the one you sit on, only while you do. */
/** 'q' from the phone: the number of a dish, at the counter of a restaurant. 'q' to every phone, when something changed: what stands on the tables. */
export type PlatesMsg = Plate[];
/** What you ordered: restaurant, dish, its number in MEAL_STATES, seconds left. Sent only while there is something. */
export type MealMsg = [of: number, dish: number, state: number, left: number];
/** You are on a bike: its number, speed, handlebar. Sent only while you are. */
export type RideState = [bike: number, v: number, sr: number];
/** 'b' from the phone: on the bike in front of me, or off. 'b' to every phone, when something changed: x cm, z cm, facing in thousandths, and who rides it, 0 for nobody. */
export type BikeState = [x: number, z: number, ry: number, by: number];
/** Your order on its way: the rider and how far away, in units. Sent only while there is one. */
export type OrderState = [rider: number, distance: number];
/** Your health, only while it is not full. down: knocked out. help: metres to the ambulance or the nurse, -1 while it is not on its way. */
/** help: metres until somebody helps, -1 when nobody comes yet, -2 and less in the ring: back on your feet in (-2 - help) seconds. */
export type HurtState = [hp: number, down: 0 | 1, help: number];
/** 'e' from the phone: BoutMsg, about the organised fights in the arena. 'e' to the phone: BoutNews. */
/** 'f' from the phone: the number of a kick in MOVES. The server decides whether it lands. 'f' to everybody near: who hit whom, and the health left. move: BY_BAT when a guard did it, BY_DOG when a dog did. */
export type HitNews = [by: number, to: number, hp: number, move: number];
/** 'n' both ways: the phone's own time, sent back untouched, to measure the ping. 'p' from the phone: PerfReport. 'l': LoadReport. */
/** 'a' from the phone: new clothes. */
export type DressMsg = [hj: 0 | 1, av: AvatarCode];
/** 'o' from the phone: the id of an item. 'd' to the phone: it was handed over. */
export interface Delivered { item: string; rider: number }
/** 'h' from the phone: through the door in front of me, in or out. The server knows where the doors are. */
/** 'm' to every phone, once a second: where each player is, for the map. Whole units. */
export type Roster = [id: number, name: string, x: number, z: number][];
/** ticket: secret, only this phone knows it. 'u' to the phone: a new version is waiting, join it with your ticket. */
/** brawl: this server allows fights everywhere, not only in the arena. */
export interface Welcome { brawl?: 1; ticket: string; id: number; seed: number; spawn: [x: number, z: number, ry: number]; ensia?: number }

/** 'g' from the phone, about the Loup-Garou circle. */
export type WolfMsg = ['join'] | ['leave'] | ['start'] | ['pick', number] | ['setup', WolfSetup];
/** 'g' to the phone, when something changed. ids: who sits on each seat. left: seconds until the next step. */
export interface WolfState { view: WolfView; left: number; ids: number[]; animator: number }

export type { RaceMsg } from './race.ts';

const isInt = (v: unknown, a: number, b: number): v is number => typeof v == 'number' && Number.isInteger(v) && v >= a && v <= b;

export function parseInput(m: unknown): InputMsg | null {
  if (!Array.isArray(m) || m.length != 4) return null;
  const [s, a, l, j] = m;
  return isInt(s, 1, 2 ** 31) && isInt(a, -4000, 4000) && isInt(l, 0, 100) && isInt(j, 0, 1) ? [s, a, l, j as 0 | 1] : null;
}

export function parseWolf(m: unknown): WolfMsg | null {
  if (!Array.isArray(m)) return null;
  if (m.length == 1 && (m[0] == 'join' || m[0] == 'leave' || m[0] == 'start')) return [m[0]];
  if (m.length == 2 && m[0] == 'pick' && isInt(m[1], -1, 63)) return ['pick', m[1]];
  const s = m.length == 2 && m[0] == 'setup' && typeof m[1] == 'object' && m[1];
  if (!s || !isInt(s.size, 0, 99) || !isInt(s.wolves, 0, 99) || !Array.isArray(s.roles) || s.roles.length > SPECIALS.length || !s.roles.every((r: unknown) => SPECIALS.includes(r as Special))) return null;
  const setup: WolfSetup = { size: s.size, wolves: s.wolves, roles: [...s.roles] };
  return goodSetup(setup) ? ['setup', setup] : null;
}

/** Letters, digits, spaces and - ' _ only, 14 at most. Anything else becomes "Student". */
export const cleanName = (n: unknown) =>
  (typeof n == 'string' ? n.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} _'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14).trim() : '') || 'Student';

/** Two players never carry the same username at the same time: the second Ali becomes Ali2. */
export function freeName(name: string, taken: Iterable<string>) {
  const t = new Set([...taken].map(n => n.toLowerCase()));
  let n = name;
  for (let i = 2; t.has(n.toLowerCase()); i++) n = name.slice(0, 14 - String(i).length).trim() + i;
  return n;
}

export function parseDress(m: unknown): DressMsg | null {
  return Array.isArray(m) && m.length == 2 && isInt(m[0], 0, 1) && parseAvatar(m[1]) ? [m[0] as 0 | 1, m[1]] : null;
}

export function parseJoin(o: any): JoinOptions | null { // any: this is raw text from the network
  if (!o || typeof o != 'object' || !SCHOOLS.includes(o.sch) || (o.g != 'm' && o.g != 'f')) return null;
  return { ...(typeof o.from == 'string' && /^[\w-]{24}$/.test(o.from) && { from: o.from }), ...(typeof o.dev == 'string' && /^[\w-]{16,40}$/.test(o.dev) && { dev: o.dev }), ...(typeof o.acc == 'string' && /^[\w-]{32}$/.test(o.acc) && { acc: o.acc }), v: Number(o.v), name: cleanName(o.name), g: o.g, sch: o.sch, hj: o.g == 'f' && o.hj == 1 ? 1 : 0, av: parseAvatar(o.av) ? o.av : packAvatar(newAvatar(() => 0.4, o.g)) };
}
