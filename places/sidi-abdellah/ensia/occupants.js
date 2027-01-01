// SPDX-License-Identifier: AGPL-3.0-or-later

import { lightPerson } from './person-light.js';

// Room-local routes through the TD aisle, west lab landings and amphitheatre aisle.
const routes = [
  [[-15.5, 4.6], [26, 4.6]],
  [[-22.45, 27.8], [-22.45, 5.9], [-22.8, -6.4]],
  [[.9, 22], [1.05, -8.9], [7.05, -10.2], [7.1, -19.8], [.2, -21.65],
    [.2, -25.5], [8.45, -26.35], [8.45, -35.85]],
];
const lecturers = [
  { x: 32.3, y: .03, z: 5, facing: -Math.PI / 2, bounds: [31, 33.5, 2.8, 7.2] },
  { x: -2.2, y: .34, z: -38.67, facing: 0, bounds: [-4.5, 2.5, -39.15, -38.16] },
];
const wardrobes = [
  ['#427c71', '#28373f', '#b9805c', '#342724', '#b88039'],
  ['#b35e4b', '#3c414d', '#89543d', '#252221', '#363e58'],
  ['#526794', '#4a433a', '#dbad83', '#554036', '#89506b'],
  ['#414e57', '#36363e', '#ac7553', '#33302d', '#cbb494'],
  ['#83634f', '#2c3b4f', '#d7a478', '#606166', '#46656c'],
];

// Centre of a TD chair, or the bank, tier and column from amphi.js.
function tier(bank, row, column) {
  const count = bank === 0 ? 8 : 7;
  const pitch = ((bank === 0 ? 12.05 : 10.2) - .46) / count;
  return {
    x: bank * 15.96 + (column - (count - 1) / 2) * pitch,
    y: .28 + row * .36, z: -35.5 + row * 1.2 + .81,
  };
}

function audience({ T, group, part, box, merge }, material) {
  const seats = [
    { x: 19.06, z: 1.68, y: 0 }, { x: 23.46, z: 9.98, y: 0 }, { x: 27.86, z: .02, y: 0 },
    tier(-1, 2, 5), tier(0, 1, 2), tier(0, 1, 3), tier(0, 4, 6), tier(1, 3, 2),
  ];
  const pieces = [];
  // Drop the underside of each piece where it rests on another surface.
  const shape = box(1, 1, 1);
  shape.setIndex(Array.from(shape.index.array).filter(i => shape.attributes.normal.getY(i) > -.5));
  const indices = shape.index.count;
  for (const [i, seat] of seats.entries()) {
    const td = seat.y === 0;
    const [top, trousers, skin, hair] = wardrobes[i % wardrobes.length];
    const pose = new T.Matrix4().makeRotationY(td ? Math.PI / 2 : Math.PI);
    pose.setPosition(seat.x, seat.y, seat.z);
    const add = (...args) => {
      const piece = part(shape, ...args);
      piece.g.applyMatrix4(pose);
      pieces.push(piece);
    };
    seat.start = pieces.length * indices;
    // Local +z faces the teaching wall. Vary the lean and head turn.
    const lean = i % 2 ? .19 : .09, glance = (i % 3 - 1) * .24;
    const desk = td ? 1.13 : 1.073;
    add(trousers, 0, .72, .18, .445, .22, .66);
    add(top, 0, 1.12, lean * .35, .52, .70, .35, lean);
    add(skin, 0, 1.62, lean, .345, .37, .33, .08, 0, glance);
    add(hair, 0, 1.79, lean - .03, .375, i % 3 ? .16 : .22, .365, .08, 0, glance);
    for (const side of [-1, 1]) {
      add(top, side * .31, 1.25, .225, .165, .355, .19, -.72);
      add(skin, side * .31, desk + .067, td ? .60 : .48, .145, .135, td ? .68 : .44);
      add(trousers, side * .126, .42, .414, .185, .59, .19);
      add('#292a30', side * .126, .105, .46, .205, .165, .31);
    }
    seat.end = pieces.length * indices;
  }
  const mesh = new T.Mesh(merge(pieces), material);
  mesh.visible = false;
  group.add(mesh);
  shape.dispose();
  for (const piece of pieces) piece.g.dispose();
  const index = mesh.geometry.index, original = index.array.slice();
  // The seats stay available to players. Only patch the affected index range
  // as someone approaches or leaves, keeping all spectators in one draw call.
  return (school, player, others) => {
    mesh.visible = school;
    if (!school) return;
    for (const seat of seats) {
      if (seat.y > 0) continue; // tier banks are solid
      const near = p => Math.hypot(p.x - seat.x, p.z - seat.z) < 1.35;
      const hidden = !!((player && near(player)) || others?.some(near));
      if (hidden === !!seat.hidden) continue;
      seat.hidden = hidden;
      if (hidden) index.array.fill(0, seat.start, seat.end);
      else index.array.set(original.subarray(seat.start, seat.end), seat.start);
      index.needsUpdate = true;
    }
  };
}

// A joint carries rigid coloured pieces. Keep their source vertices in joint
// space so posing updates a single buffer per figure with no extra draw calls.
function figure({ T, box, part, merge }, material, palette, teaching, scale) {
  const [top, trousers, skin, hair, accent] = palette;
  const cube = box(1, 1, 1);
  const tapered = cube.clone();
  const corners = tapered.attributes.position;
  for (let i = 0; i < corners.count; i++) {
    const narrow = corners.getY(i) < 0;
    corners.setX(i, corners.getX(i) * (narrow ? .76 : 1));
    corners.setZ(i, corners.getZ(i) * (narrow ? .88 : 1));
  }
  tapered.computeVertexNormals();

  const root = new T.Object3D();
  const pieces = [];
  const joint = (parent, x, y, z = 0) => {
    const node = new T.Object3D();
    node.position.set(x, y, z);
    parent.add(node);
    return node;
  };
  const add = (node, colour, x, y, z, w, h, d, shape = cube) => {
    pieces.push({ node, ...part(shape, colour, x, y, z, w, h, d) });
  };
  const hips = joint(root, 0, .98);
  const chest = joint(hips, 0, .10);
  const head = joint(chest, 0, .61);
  add(hips, trousers, 0, .03, 0, .43, .24, .31);
  add(chest, top, 0, .28, 0, .55, .67, .37, tapered);
  add(head, skin, 0, .185, .014, .35, .395, .33, tapered);
  add(head, hair, 0, .359, -.024, .368, .16, .337);
  add(head, skin, 0, .165, .187, .095, .083, .068, tapered);

  const arms = [], legs = [];
  for (const side of [-1, 1]) {
    const shoulder = joint(chest, side * .31, .51);
    const elbow = joint(shoulder, 0, -.28);
    arms.push({ shoulder, elbow, side });
    add(shoulder, top, 0, -.12, 0, .185, .33, .235, tapered);
    add(elbow, top, 0, -.128, .015, .149, .278, .186, tapered);
    add(elbow, skin, 0, -.277, .020, .125, .145, .145, tapered);

    const thigh = joint(hips, side * .125, -.025);
    const knee = joint(thigh, 0, -.43);
    legs.push({ thigh, knee, side });
    add(thigh, trousers, 0, -.205, 0, .22, .47, .257, tapered);
    add(knee, trousers, 0, -.182, 0, .177, .434, .201, tapered);
    add(knee, '#27282d', 0, -.449, .066, .202, .154, .321);
  }
  if (teaching) add(arms[0].elbow, accent, -.058, -.28, .098, .075, .26, .194);
  else add(chest, accent, 0, .27, -.224, .42, .50, .228, tapered);

  const geometry = merge(pieces);
  const { position, normal } = geometry.attributes;
  const sourcePositions = position.array.slice();
  const sourceNormals = normal.array.slice();
  position.setUsage(T.DynamicDrawUsage);
  normal.setUsage(T.DynamicDrawUsage);
  // Covers the raised hands and full stride even before the first frame.
  geometry.boundingSphere = new T.Sphere(new T.Vector3(0, 1.12, 0), 1.57);
  const mesh = new T.Mesh(geometry, material);
  mesh.scale.setScalar(scale);
  let offset = 0;
  for (const piece of pieces) {
    piece.start = offset;
    offset += piece.g.attributes.position.count * 3;
    piece.end = offset;
    piece.g.dispose();
  }
  cube.dispose();
  tapered.dispose();

  return { mesh, hips, chest, head, arms, legs, updatePose() {
    root.updateMatrixWorld(true);
    for (const { node, start, end } of pieces) {
      const m = node.matrixWorld.elements;
      for (let i = start; i < end; i += 3) {
        const x = sourcePositions[i], y = sourcePositions[i + 1], z = sourcePositions[i + 2];
        position.array[i] = m[0] * x + m[4] * y + m[8] * z + m[12];
        position.array[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
        position.array[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
        // merge() packs normalized normals into a signed 16-bit attribute.
        const nx = sourceNormals[i], ny = sourceNormals[i + 1], nz = sourceNormals[i + 2];
        normal.array[i] = m[0] * nx + m[4] * ny + m[8] * nz;
        normal.array[i + 1] = m[1] * nx + m[5] * ny + m[9] * nz;
        normal.array[i + 2] = m[2] * nx + m[6] * ny + m[10] * nz;
      }
    }
    position.needsUpdate = normal.needsUpdate = true;
  } };
}

// Candidate steps that increase separation let a figure yield even if the
// player walks into them. These checks affect the occupants alone.
function approaches(x, z, from, other, radius) {
  return other && Math.hypot(x - other.x, z - other.z) < radius &&
    Math.hypot(x - other.x, z - other.z) <= Math.hypot(from.x - other.x, from.z - other.z);
}

const detours = [0, .64, -.64, 1.26, -1.26, Math.PI / 2, -Math.PI / 2];
function move(person, x, z, step, player, people, room) {
  const distance = Math.min(step, Math.hypot(x - person.x, z - person.z));
  if (!distance) return 0;
  const aim = Math.atan2(x - person.x, z - person.z);
  const radius = person.bounds ? .62 : .54;
  const [left, right, north, south] = person.bounds ?? [-room.w / 2, room.w / 2, -room.d / 2, room.d / 2];
  for (const detour of detours) {
    const heading = aim + detour;
    const nx = person.x + Math.sin(heading) * distance;
    const nz = person.z + Math.cos(heading) * distance;
    if (nx < left || nx > right || nz < north || nz > south) continue;
    if (room.solids.some(([sx, sz, w, d, h]) => h > person.y &&
      Math.hypot(Math.max(0, Math.abs(nx - sx) - w / 2), Math.max(0, Math.abs(nz - sz) - d / 2)) < radius)) continue;
    if (approaches(nx, nz, person, player, 1.18) || people.some(other =>
      other !== person && other.mesh.visible && approaches(nx, nz, person, other, 1.20))) continue;
    person.x = nx;
    person.z = nz;
    return distance;
  }
  return 0;
}

// A student who reaches a shut door walks back along the same route.
// If the door closes mid-crossing, move clear on the nearer side first.
const crossings = [
  { id: 'td', axis: 'x', at: 11, segment: 1 },
  { id: 'lab', axis: 'z', at: -2, segment: 2 },
  { id: 'amphi', axis: 'z', at: -24, segment: 5 },
];

function walk(person, dt, time, player, people, room, doors) {
  const { id, axis, at, segment } = person.crossing;
  if (doors?.[id] === false && Math.max(person.next, person.next - person.direction) === segment) {
    const gap = person[axis] - at;
    const targetSide = Math.sign(person.route[person.next][axis === 'x' ? 0 : 1] - at);
    if (Math.abs(gap) < .68) person[axis] = at + (Math.sign(gap) || targetSide) * .68;
    if (Math.abs(gap) < 1.6 && gap * targetSide < 0) {
      person.direction *= -1;
      person.next += person.direction;
      person.pause = .6;
    }
  }
  const [x, z] = person.route[person.next];
  const remaining = Math.hypot(x - person.x, z - person.z);
  const target = Math.atan2(x - person.x, z - person.z);
  const angle = target - person.facing;
  person.facing += Math.max(-4 * dt, Math.min(4 * dt, Math.atan2(Math.sin(angle), Math.cos(angle))));
  let distance = 0;
  if (player && Math.hypot(person.x - player.x, person.z - player.z) < 1.08) {
    const away = Math.atan2(person.x - player.x, person.z - player.z);
    distance = move(person, person.x + Math.sin(away), person.z + Math.cos(away),
      dt * person.speed * .68, player, people, room);
  } else if (person.pause > 0) person.pause -= dt;
  else if (remaining < .075) {
    if (person.next + person.direction < 0 || person.next + person.direction === person.route.length) {
      person.direction *= -1;
      person.pause = 1.6;
    }
    person.next += person.direction;
  } else {
    const speed = person.speed * Math.max(0, Math.cos(angle)) * Math.min(1, .4 + remaining * 1.2);
    distance = move(person, x, z, dt * speed, player, people, room);
  }

  person.phase += 4.6 * distance;
  person.stride += ((dt ? distance / (dt * person.speed) : 0) - person.stride) * Math.min(1, dt * 10);
  const swing = Math.sin(person.phase) * person.stride;
  person.hips.position.y = .98 + .028 * Math.cos(person.phase * 2) * person.stride;
  person.chest.rotation.y = -.10 * swing;
  person.head.rotation.y = .15 * Math.sin(time * 1.4);
  for (const { shoulder, elbow, side } of person.arms) {
    shoulder.rotation.set(.41 * side * swing, 0, side * .08);
    elbow.rotation.x = -.18 - .19 * Math.max(0, -side * swing);
  }
  for (const { thigh, knee, side } of person.legs) {
    thigh.rotation.x = -.5 * side * swing;
    knee.rotation.x = Math.max(0, -side * swing) * .58;
  }
}

function teach(person, dt, time, player, people, room) {
  const { x, z } = person.mark;
  let tx = x, tz = z;
  if (player && Math.hypot(player.x - x, player.z - z) < 1.45) {
    // Shift along the teaching wall and stay on the amphitheatre apron.
    if (person.mark.facing === 0) tx += player.x < person.x ? 1.65 : -1.65;
    else tz += player.z < person.z ? 1.65 : -1.65;
  }
  const distance = move(person, tx, tz, dt * .9, player, people, room);
  person.phase += distance * 6;
  const stride = dt ? distance / (dt * .9) : 0;
  const sway = Math.sin(time * .69);
  const emphasis = .5 + .5 * Math.sin(time * 1.12);
  person.hips.position.y = .98 + .021 * stride * Math.sin(person.phase * 2);
  person.chest.rotation.set(-.03, .21 * sway, -.046 * sway);
  person.head.rotation.set(.08 * Math.sin(time * 2), .19 * sway, .035 * Math.cos(time));
  for (const { shoulder, elbow, side } of person.arms) {
    const pointing = side === 1 ? emphasis : .18 * (1 - emphasis);
    shoulder.rotation.set(-.13 - .98 * pointing, 0, side * (.09 + .48 * pointing));
    elbow.rotation.x = -.38 - .62 * pointing;
  }
  for (const { thigh, knee, side } of person.legs) {
    const step = side * Math.sin(person.phase) * stride;
    thigh.rotation.z = .31 * step;
    knee.rotation.x = .28 * Math.max(0, step);
  }
}

/** playerPosition() and others use room-local { x, z } coordinates. */
export default function occupants(tools) {
  const { T, group, room, playerPosition } = tools;
  const material = lightPerson(new T.MeshLambertMaterial({ vertexColors: true }), tools.cutaway);
  const people = routes.map((route, i) => ({
    ...figure(tools, material, wardrobes[i], false, [.96, 1.02, .93][i]),
    route, crossing: crossings[i], x: [-7, -22.45, 1][i], y: .03, z: [4.6, 16.1, 10][i],
    next: 1, direction: 1, pause: 0, facing: i === 0 ? Math.PI / 2 : Math.PI,
    speed: [2.45, 2.17, 2.32][i], phase: i * 2.3, stride: 0,
  }));
  lecturers.forEach((mark, i) => people.push({
    ...figure(tools, material, wardrobes[i + 3], true, [1.02, .99][i]),
    ...mark, mark, phase: 0,
  }));
  for (const person of people) {
    person.mesh.visible = false;
    group.add(person.mesh);
  }

  const seated = audience(tools, material);
  let time = 0;
  return (dt, minute, doors, others) => {
    dt = Math.max(0, Math.min(.05, dt));
    time += dt;
    // Match the game timetable: classes at 09:00 and 14:00, for 90 minutes.
    const classes = minute >= 540 && minute < 630 || minute >= 840 && minute < 930;
    const school = minute >= 505 && minute < 930;
    for (const person of people) person.mesh.visible = person.mark ? classes : school;
    const player = playerPosition?.();
    seated(school, player, others);
    if (!school) return;
    people.forEach((person, i) => {
      if (!person.mesh.visible) return;
      if (person.mark) teach(person, dt, time + 2.4 * i, player, people, room);
      else walk(person, dt, time + i, player, people, room, doors);
      person.mesh.position.set(person.x, person.y, person.z);
      person.mesh.rotation.y = person.facing;
      person.updatePose();
    });
  };
}
