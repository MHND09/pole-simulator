import { drawEnsiaFixtures } from './ensia-fixtures.js';
import { invitation, kindOf } from '@pole/content';
import { release } from './zones.ts';
import { EMPTY, insideOf, roomCentre, type Door } from '@pole/shared';

/** The drawing tools of the game. any: Three.js r128 has no types. */
interface Tools { T: any; scene: any; part: any; merge: any; box: any; tex: any; doors: Door[]; insides: Record<string, () => Promise<any>>; colour(key: string): string }

/** The inside of a building that nobody has built yet: plain on purpose, with a banner that says so. Only the room you are in exists.
 *  Its walls are seen from inside only, so the camera may stand behind them. */
export function createRooms(k: Tools) {
  const { T } = k;
  const nearby: { x: number; z: number }[] = [];
  let now: any = null, shown = -1;
  type G = CanvasRenderingContext2D;

  const text = (g: G, s: string, x: number, y: number, size: number, colour: string, most: number) => { g.fillStyle = colour; g.font = `900 ${size}px Nunito,"Noto Sans Arabic",Tahoma,Arial`; g.fillText(s, x, y, most); };
  const flat = (w: number, h: number, map: any, x: number, y: number, z: number, ry = 0, rx = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); return m; };

  function banner(d: Door) {
    const t = invitation(d.name, kindOf(d.key));
    return k.tex(1024, 560, (g: G) => {
      g.fillStyle = '#14213a'; g.fillRect(0, 0, 1024, 560);
      g.save(); g.beginPath(); g.rect(0, 0, 1024, 44); g.rect(0, 516, 1024, 44); g.clip(); // building site tape
      g.fillStyle = '#ffc62e'; g.fillRect(0, 0, 1024, 560); g.fillStyle = '#14213a';
      for (let x = -80; x < 1100; x += 76) for (const y of [0, 516]) { g.beginPath(); g.moveTo(x, y + 44); g.lineTo(x + 38, y + 44); g.lineTo(x + 76, y); g.lineTo(x + 38, y); g.fill(); }
      g.restore();
      g.textAlign = 'center'; g.textBaseline = 'middle';
      text(g, t.ar, 512, 112, 66, '#ffc62e', 940);
      text(g, t.title, 512, 196, 62, '#ffffff', 940);
      t.text.forEach((s, i) => text(g, s, 512, 278 + i * 50, 38, '#dfe8f7', 940));
      text(g, t.foot, 512, 455, 48, '#ff8a4c', 940);
    }, 1);
  }
  const frames = () => k.tex(1024, 256, (g: G) => {
    ['YOUR PHOTO', 'YOUR DRAWING', 'YOUR CLASSROOM', 'YOUR NAME'].forEach((s, i) => {
      const x = i * 256;
      g.fillStyle = '#8a6a44'; g.fillRect(x, 0, 256, 256); g.fillStyle = '#fffdf4'; g.fillRect(x + 14, 14, 228, 228);
      g.setLineDash([14, 10]); g.lineWidth = 5; g.strokeStyle = '#b9b3a2'; g.strokeRect(x + 32, 32, 192, 192); g.setLineDash([]);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      text(g, s, x + 128, 112, 34, '#14213a', 176); text(g, 'here', x + 128, 156, 34, '#ff5a1f', 176);
    });
  }, 1);

  /** Floor, walls, ceiling and the way out. For every room, whoever builds the rest. */
  function shell(g: any, d: Door, c: string) {
    const { w: W, d: D, h: H } = insideOf(d);
    const tiled = (size: number, draw: (g: G) => void, x: number, y: number) => { const t = k.tex(size, size, draw, 1); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); return t; };
    const floor = tiled(256, q => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { q.fillStyle = (a + b) % 2 ? '#a39d90' : '#938d80'; q.fillRect(a * 128, b * 128, 128, 128); } q.strokeStyle = '#7d776b'; q.lineWidth = 3; q.strokeRect(0, 0, 128, 128); q.strokeRect(128, 128, 128, 128); }, W / 4, D / 4);
    const wall = (n: number) => tiled(256, q => { q.fillStyle = '#f1ebdd'; q.fillRect(0, 0, 256, 256); q.fillStyle = c; q.fillRect(0, 168, 256, 88); q.fillStyle = '#ffffff55'; q.fillRect(0, 162, 256, 7); q.fillStyle = '#00000014'; q.fillRect(0, 0, 3, 256); q.fillStyle = '#5d6472'; q.fillRect(0, 246, 256, 10); }, n / 4.5, 1);
    const roof = tiled(256, q => { q.fillStyle = '#e9e7e1'; q.fillRect(0, 0, 256, 256); q.strokeStyle = '#cfccc4'; q.lineWidth = 4; q.strokeRect(0, 0, 256, 256); q.fillStyle = '#ffffff'; q.fillRect(64, 96, 128, 64); }, W / 6, D / 6);
    const f = flat(W, D, floor, 0, 0.01, 0, 0, -Math.PI / 2); f.material = new T.MeshLambertMaterial({ map: floor }); f.receiveShadow = true;
    g.add(f, flat(W, D, roof, 0, H, 0, 0, Math.PI / 2),
      flat(W, H, wall(W), 0, H / 2, -D / 2), flat(W, H, wall(W), 0, H / 2, D / 2, Math.PI), flat(D, H, wall(D), -W / 2, H / 2, 0, Math.PI / 2), flat(D, H, wall(D), W / 2, H / 2, 0, -Math.PI / 2));
    // the way out: daylight behind glass
    g.add(flat(5, 4.2, k.tex(256, 216, (q: G) => { const s = q.createLinearGradient(0, 0, 0, 216); s.addColorStop(0, '#bfe0f7'); s.addColorStop(1, '#f4f8ea'); q.fillStyle = s; q.fillRect(0, 0, 256, 216); q.fillStyle = '#4d5666'; for (const x of [0, 122, 246]) q.fillRect(x, 0, 11, 216); q.fillRect(0, 0, 256, 38); q.textAlign = 'center'; q.textBaseline = 'middle'; text(q, 'خروج · EXIT', 128, 20, 25, '#7dffb0', 220); }, 1), 0, 2.1, D / 2 - 0.05, Math.PI));
  }

  /** Nobody built it yet: the banner, places for photos on the walls, a desk with the name. */
  function waiting(g: any, d: Door, c: string) {
    const { w: W, d: D } = EMPTY, map = frames(), L: any[] = [];
    g.add(flat(9.6, 5.25, banner(d), 0, 3.55, -D / 2 + 0.06));
    for (let n = 0; n < 4; n++) {
      const p = new T.PlaneGeometry(2.6, 2.6), uv = p.attributes.uv, e = n % 2 ? 1 : -1;
      for (let j = 0; j < uv.count; j++) uv.setX(j, (uv.getX(j) + n) / 4);
      const q = new T.Mesh(p, new T.MeshBasicMaterial({ map }));
      q.position.set(e * (W / 2 - 0.05), 3.7, n < 2 ? -1.4 : 3.6); q.rotation.y = -e * Math.PI / 2;
      g.add(q);
    }
    EMPTY.solids.forEach(([x, z, w, dd, h], n) => {
      if (n == 0) L.push(k.part(k.box(w, h, dd), '#b98a5a', x, h / 2, z), k.part(k.box(w + 0.3, 0.12, dd + 0.3), '#f1ebdd', x, h, z)); // desk
      else if (h < 1) { L.push(k.part(k.box(w, 0.16, dd), '#a87848', x, h, z)); for (const e of [-1, 1]) L.push(k.part(k.box(w * 0.8, h, 0.16), '#3b4150', x, h / 2, z + e * (dd / 2 - 0.5))); } // bench
      else L.push(k.part(k.box(w, h, dd), '#e2dccd', x, h / 2, z), k.part(k.box(w + 0.06, 1.1, dd + 0.06), c, x, 0.55, z)); // column
    });
    const own = new T.Mesh(k.merge(L), new T.MeshLambertMaterial({ vertexColors: true })); own.castShadow = own.receiveShadow = true;
    g.add(own, flat(5.4, 0.9, k.tex(1024, 170, (q: G) => { q.fillStyle = c; q.fillRect(0, 0, 1024, 170); q.textAlign = 'center'; q.textBaseline = 'middle'; text(q, d.name, 512, 88, 118, '#ffffff', 960); }, 1), 0, 0.66, -4.78));
  }

  function build(i: number) {
    const d = k.doors[i], c = k.colour(d.key), g = new T.Group(), m = roomCentre(i), own = k.insides[d.key];
    g.position.set(m.x, 0, m.z);
    const base = new T.Group();
    shell(base, d, c);
    g.add(base);
    k.scene.add(g);
    if (!d.room || !own) waiting(g, d, c);
    // what the builders of this place made, see places/README.md
    else void own().then(draw => {
      if (now !== g) return;
      draw({
        ...k, drawEnsiaFixtures, group: g, room: d.room, name: d.name, colour: c, flat, text,
        replaceShell: () => release(base),
      });
    }).catch(e => console.error('The inside of', d.name, e));
    return g;
  }

  return {
    /** -1: outside. */
    show(i: number) {
      if (i == shown) return;
      shown = i;
      if (now) { release(now); now = null; }
      if (i >= 0 && k.doors[i]) now = build(i);
    },
    frame(dt: number, minute: number, player: { x: number; z: number }, state: unknown, people?: { x: number; z: number; kind: string }[]) {
      if (!now?.userData.frame) return;
      const { x, z } = now.position;
      let count = 0;
      if (people) for (const other of people) {
        if (other.kind !== 'player' || other === player) continue;
        const at = nearby[count++] ??= { x: 0, z: 0 };
        at.x = other.x - x;
        at.z = other.z - z;
      }
      nearby.length = count;
      now.userData.frame(dt, minute, player.x - x, player.z - z, state, nearby);
    },
    get shown() { return shown; },
  };
}
