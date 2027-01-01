// SPDX-License-Identifier: AGPL-3.0-or-later

import { DOOR_REACH, roomAt, roomCentre, type Door, type Inside } from '@pole/shared';
import { ensiaMap } from '../../../../places/sidi-abdellah/ensia/map.ts';
import './indoor-map.css';

interface Setup {
  overlay: HTMLElement;
  doors: readonly Door[];
  player(): { x: number; z: number };
  paintCampus(switchHeight: number): void;
  drawPlayer(g: CanvasRenderingContext2D, scale: number): void;
}

const PAD = 4;
const FLOOR = '#f7f2e6';
const WALL = '#536279';
const EXIT = '#126749';

function drawPlan(room: Inside) {
  const plan = document.createElement('canvas');
  const scale = 6;
  const { w, d, solids } = room;
  plan.width = Math.ceil((w + 2 * PAD) * scale);
  plan.height = Math.ceil((d + 2 * PAD) * scale);
  const g = plan.getContext('2d')!;
  g.translate(plan.width / 2, plan.height / 2);
  g.scale(scale, scale);
  g.fillStyle = FLOOR;
  g.fillRect(-w / 2, -d / 2, w, d);
  g.save();
  g.beginPath();
  g.rect(-w / 2, -d / 2, w, d);
  g.clip();
  for (const [x, z, width, depth, height] of solids) {
    g.fillStyle = height >= 2.2 ? WALL : '#b3ad9e';
    g.fillRect(x - width / 2, z - depth / 2, width, depth);
  }
  g.restore();
  g.strokeStyle = WALL;
  g.lineWidth = .44;
  g.strokeRect(-w / 2, -d / 2, w, d);
  // The green area follows the exit interaction radius at the south wall.
  g.fillStyle = '#bae5cc';
  g.strokeStyle = EXIT;
  g.beginPath();
  g.arc(0, d / 2, DOOR_REACH, Math.PI, 2 * Math.PI);
  g.closePath();
  g.fill();
  g.stroke();
  return plan;
}

/** Switch the existing map overlay between campus and the playable ENSIA interior. */
export function createIndoorMap({ overlay, doors, player, paintCampus, drawPlayer }: Setup) {
  const campus = overlay.querySelector<HTMLCanvasElement>('#bigc')!;
  const friends = overlay.querySelector<HTMLElement>('#friends')!;
  const closeButton = overlay.querySelector<HTMLButtonElement>('#bigx')!;
  const title = overlay.querySelector('h2')!;
  const campusHint = title.nextElementSibling as HTMLElement;
  const campusTitle = title.textContent;
  const campusClose = closeButton.textContent;
  const roomIndex = doors.findIndex(d => d.key === ensiaMap.door);
  const room = doors[roomIndex]?.room;
  const centre = roomCentre(roomIndex);
  const floor = document.createElement('canvas');
  floor.id = 'ensia-floor-map';
  floor.setAttribute('role', 'img');
  floor.setAttribute('aria-label', 'Playable ENSIA floor plan with your location and the exit');
  floor.hidden = true;

  const switcher = document.createElement('div');
  switcher.className = 'map-switch';
  switcher.setAttribute('role', 'group');
  switcher.setAttribute('aria-label', 'Map view');
  switcher.hidden = true;
  const floorButton = viewButton('ENSIA floor', floor.id, true);
  const campusButton = viewButton('Campus', campus.id, false);
  switcher.append(floorButton, campusButton);
  campus.before(switcher, floor);

  let preferFloor = true;
  let remaining = 0;
  let cached: { solids: Inside['solids']; plan: HTMLCanvasElement } | undefined;
  function planFor(room: Inside) {
    if (cached?.solids !== room.solids) cached = { solids: room.solids, plan: drawPlan(room) };
    return cached.plan;
  }

  function viewButton(label: string, target: string, indoor: boolean) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-controls', target);
    button.addEventListener('click', () => {
      preferFloor = indoor;
      paint();
    });
    return button;
  }

  function paint() {
    if (overlay.hidden) return;
    const at = player();
    const inside = !!room && roomAt(at.x, at.z) === roomIndex;
    if (!inside) {
      preferFloor = true;
      if (switcher.contains(document.activeElement)) closeButton.focus();
    }
    const showFloor = inside && preferFloor;
    switcher.hidden = !inside;
    floorButton.setAttribute('aria-pressed', String(showFloor));
    campusButton.setAttribute('aria-pressed', String(!showFloor));
    const nextTitle = showFloor ? 'ENSIA floor map' : campusTitle;
    const nextClose = inside ? 'Close map' : campusClose;
    if (title.textContent !== nextTitle) title.textContent = nextTitle;
    if (closeButton.textContent !== nextClose) closeButton.textContent = nextClose;
    campus.hidden = showFloor;
    floor.hidden = !showFloor;
    remaining = showFloor ? .1 : .5;
    if (showFloor) {
      campusHint.hidden = friends.hidden = true;
      paintFloor(room, at.x - centre.x, at.z - centre.z);
    } else {
      paintCampus(inside ? switcher.offsetHeight + 10 : 0);
    }
  }

  function paintFloor(room: Inside, x: number, z: number) {
    const plan = planFor(room);
    const mapWidth = room.w + 2 * PAD;
    const mapHeight = room.d + 3 * PAD;
    const scale = Math.min(480, Math.max(1, overlay.clientWidth - 32),
      Math.max(1, overlay.clientHeight - 200) * mapWidth / mapHeight) / mapWidth;
    const width = mapWidth * scale, height = mapHeight * scale;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const pixelsWide = Math.max(1, Math.round(width * ratio));
    const pixelsHigh = Math.max(1, Math.round(height * ratio));
    if (floor.width !== pixelsWide || floor.height !== pixelsHigh) {
      floor.width = pixelsWide;
      floor.height = pixelsHigh;
      floor.style.width = `${width}px`;
      floor.style.height = `${height}px`;
    }
    const g = floor.getContext('2d')!;
    g.setTransform(pixelsWide / width, 0, 0, pixelsHigh / height, 0, 0);
    g.fillStyle = '#e6eaf2';
    g.fillRect(0, 0, width, height);
    g.drawImage(plan, 0, 0, width, (room.d + 2 * PAD) * scale);
    const midX = width / 2, midY = (room.d / 2 + PAD) * scale;

    g.font = `800 ${Math.max(9, Math.min(15, 3 * scale))}px Nunito, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 3;
    g.strokeStyle = FLOOR;
    g.fillStyle = '#14213a';
    for (const [label, lx, lz] of ensiaMap.labels) {
      g.strokeText(label, midX + lx * scale, midY + lz * scale, 21 * scale);
      g.fillText(label, midX + lx * scale, midY + lz * scale, 21 * scale);
    }
    g.fillStyle = EXIT;
    g.fillText('Exit', midX, height - 4 * scale);
    g.save();
    g.translate(midX + x * scale, midY + z * scale);
    drawPlayer(g, .65);
    g.restore();
  }

  return {
    open() {
      preferFloor = true;
      overlay.hidden = false;
      paint();
      if (!switcher.hidden) floorButton.focus();
    },
    close() {
      overlay.hidden = true;
    },
    paint,
    frame(dt: number) {
      if (!overlay.hidden && (remaining -= dt) <= 0) paint();
    },
    /** Paint the radar background and leave the player arrow and HUD rings to the caller. */
    paintMini(g: CanvasRenderingContext2D, yaw: number): boolean {
      const at = player();
      if (!room || roomAt(at.x, at.z) !== roomIndex) return false;
      const plan = planFor(room);
      const { width, height } = g.canvas;
      const unit = width / 64;
      const mapWidth = room.w + 2 * PAD, mapHeight = room.d + 2 * PAD;
      g.clearRect(0, 0, width, height);
      g.save();
      g.beginPath();
      g.arc(width / 2, height / 2, width * 102 / 256, 0, 2 * Math.PI);
      g.fillStyle = '#e6eaf2';
      g.fill();
      g.clip();
      g.translate(width / 2, height / 2);
      g.rotate(yaw);
      g.drawImage(plan, (centre.x - at.x - mapWidth / 2) * unit,
        (centre.z - at.z - mapHeight / 2) * unit, mapWidth * unit, mapHeight * unit);
      g.restore();
      return true;
    },
  };
}
