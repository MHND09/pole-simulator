import { personLights } from './person-light.js';
import occupants from './occupants.js';
import { addDisplays } from './displays.js';
import drawEntrance from './entrance.js';
import floorMap from './floor.js';
import { layout } from './layout.js';
import { schoolLighting } from './lighting.js';

// The follow camera can be behind an indoor partition. Cut away nearby
// geometry up to just behind the avatar (8.6 units in portrait, 7.2 landscape).
function cutaway(shader) {
  shader.vertexShader = 'varying float cutDepth;\n' + shader.vertexShader.replace('#include <project_vertex>', `
    #include <project_vertex>
    cutDepth = projectionMatrix[0][0] > projectionMatrix[1][1] ? 8.15 : 6.75;
  `);
  shader.fragmentShader = 'varying float cutDepth;\n' + shader.fragmentShader.replace('#include <clipping_planes_fragment>', `
    #include <clipping_planes_fragment>
    if (gl_FragCoord.w * cutDepth > 1.0) discard;
  `);
}

const fixturePaint = new Set(['#f5f2e7', '#f4f2e8', '#f2eee0', '#fffdf2']);

export default function drawSchool(tools) {
  const { T, group, box, part, merge, tex, text } = tools;
  const lobby = new T.Group();
  lobby.position.z = 33;
  group.add(lobby);
  drawEntrance({ ...tools, group: lobby });
  const lobbySky = lobby.children[0].material.color;
  for (const mesh of lobby.children) mesh.material.onBeforeCompile = cutaway;

  const parts = [], plants = [], labels = [], ground = [], feet = [];
  const cube = box(1, 1, 1);
  // The follow camera stays above eye height. Omit the invisible bottom
  // faces of low furniture and anything sitting directly on the floor.
  const openBase = cube.clone();
  const indices = Array.from(cube.index.array);
  openBase.setIndex(indices.filter(i => cube.attributes.normal.getY(i) > -.5));
  const block = (colour, x, y, z, w, h, d) => {
    const shape = y - h / 2 < 2.2 ? openBase : cube;
    const piece = part(shape, colour, x, y, z, w, h, d);
    piece.fixture = y > 7.5 && fixturePaint.has(colour);
    parts.push(piece);
    if (y - h / 2 < .055 && h > .18 && h < 1.2 && Math.min(w, d) < .24)
      feet.push([x, z, w, d, h]);
  };

  const clump = new T.IcosahedronGeometry(1);
  const leaves = ['#315a37', '#4c703d', '#63864a', '#779450', '#416b48'];
  const fronds = ['#416437', '#577739', '#738b42', '#829848', '#466c40'];
  const twig = new T.CylinderGeometry(.43, 1, 1, 5, 1, true);
  const petal = new T.OctahedronGeometry(1);

  // A folded blade with alternating lateral cuts, shaped along an arch.
  function blade(x, y, z, angle, length, width, rise, drop, colour, steps) {
    const positions = [0, 0, 0], indices = [];
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const center = rise * Math.sin(t * Math.PI * .85) - drop * t * t;
      const spread = width * Math.sin(Math.PI * t) ** .7;
      positions.push(-spread * (i % 2 ? .92 : .50), center - spread * .24, length * (t + .045),
        0, center, length * t,
        spread * (i % 2 ? .54 : 1), center - spread * .31, length * (t + .066));
    }
    positions.push(0, rise * Math.sin(Math.PI * .85) - drop, length);
    indices.push(0, 1, 2, 0, 2, 3);
    for (let i = 1; i < steps - 1; i++) {
      const j = i * 3 - 2, k = j + 3;
      indices.push(j, k, j + 1, j + 1, k, k + 1, j + 1, k + 1, j + 2, j + 2, k + 1, k + 2);
    }
    const tip = positions.length / 3 - 1;
    indices.push(tip - 3, tip, tip - 2, tip - 2, tip, tip - 1);
    const shape = new T.BufferGeometry();
    shape.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    shape.setIndex(indices);
    shape.computeVertexNormals();
    plants.push(part(shape, colour, x, y, z, 1, 1, 1, 0, 0, angle));
  }

  function branch(x, y, z, dx, dy, dz, thickness) {
    const branchShape = twig.clone();
    const direction = new T.Vector3(dx, dy, dz);
    branchShape.scale(thickness, direction.length(), thickness);
    const orientation = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
    branchShape.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(orientation));
    plants.push(part(branchShape, '#786244', x + dx / 2, y + dy / 2, z + dz / 2));
  }

  function foliage(x, y, z, kind) {
    const turn = x * .77 + z * 1.12;
    const variation = i => .5 + .5 * Math.sin(turn * 1.7 + i * 4.61);
    if (kind === 'palm') {
      for (let i = 0; i < 11; i++) {
        const low = i < 7;
        const size = variation(i);
        const angle = turn + (low ? i * .90 : i * 1.57 + .50) + size * .25;
        blade(x, y + (low ? 0 : .11), z, angle,
          low ? .96 + size * .40 : .64 + size * .30, .12 + size * .07,
          low ? .38 + size * .19 : .67 + size * .23, low ? .56 + size * .18 : .16 + size * .12,
          fronds[i % fronds.length], 5);
      }
      return;
    }
    if (kind === 'tree') {
      for (let i = 0; i < 8; i++) {
        const angle = turn + i * 2.40;
        const size = variation(i), radius = i < 5 ? .52 + size * .31 : .19 + size * .26;
        const dx = Math.sin(angle) * radius, dz = Math.cos(angle) * radius;
        const dy = (i < 5 ? .28 : .85) + size * .26;
        if (i < 4) branch(x, y - .19, z, dx, dy + .15, dz, .08 + size * .025);
        plants.push(part(clump, leaves[i % leaves.length], x + dx, y + dy, z + dz,
          .58 + size * .22, .40 + size * .24, .62 + size * .17, size, .3, angle));
      }
      return;
    }
    for (let i = 0; i < 7; i++) {
      const angle = turn + i * 2.40;
      const size = variation(i), radius = i === 0 ? .11 : .31 + size * .23;
      const dx = Math.sin(angle), dz = Math.cos(angle);
      const py = y + (i === 0 ? .29 : .05 + size * .25);
      plants.push(part(clump, leaves[i % leaves.length], x + dx * radius, py, z + dz * radius,
        .31 + size * .2, .23 + size * .16, .33 + size * .14, .4, size, angle));
      if (i % 2 === 1) {
        const px = x + dx * (radius + .18), pz = z + dz * (radius + .18);
        for (let j = 0; j < 3; j++) {
          const a = angle + j * 2.1;
          plants.push(part(petal, j === 1 ? '#d6a0ac' : '#ac627a',
            px + .09 * Math.sin(a), py + .27 + .04 * j, pz + .09 * Math.cos(a),
            .085, .063, .081, a, .4, a));
        }
      }
    }
  }
  const sign = (label, x, y, z, turn) => labels.push({ label, x, y, z, turn });
  const rails = [];
  const railing = (x, y, z, width, turn) => rails.push({ x, y, z, width, turn });
  const solids = layout(block, sign, foliage, railing);
  labels.push({ label: '< Library    ^ Classes    Admin >', x: 0, y: 5.12, z: 30.73, turn: 0, width: 4.95 });
  // The long window between the covered gallery and second court.
  const glass = new T.MeshBasicMaterial({ color: '#6999aa', transparent: true, opacity: .24, depthWrite: false, side: T.DoubleSide });
  glass.onBeforeCompile = cutaway;
  const lighting = schoolLighting(T, lobbySky, glass.color);
  const windowPane = new T.Mesh(new T.PlaneGeometry(9.2, 1.74), glass);
  windowPane.position.set(0, 2.2, -16);
  group.add(windowPane);

  // Bake a soft top light into the merged faces. The campus sun otherwise
  // washes out the whiteboards and the cream plaster on south-facing walls.
  function shadeFaces(pieces, material) {
    const geometry = merge(pieces);
    const { color, normal, position } = geometry.attributes;
    for (let i = 0; i < color.count; i++) {
      // r128 reads raw integers from the merge helper's packed attributes.
      const y = position.getY(i);
      const light = .915 + (.08 * normal.getY(i) - .065 * normal.getX(i)) / 32767
        - .11 * Math.max(0, 1 - y / 1.4);
      color.setXYZ(i, color.getX(i) * light, color.getY(i) * light, color.getZ(i) * light);
    }
    group.add(new T.Mesh(geometry, material));
    return geometry;
  }
  const walls = lighting.material(new T.MeshBasicMaterial({ vertexColors: true }), 'walls', cutaway);
  const geometry = shadeFaces(parts, walls);
  const fixture = new Uint8Array(geometry.attributes.position.count);
  let offset = 0;
  for (const piece of parts) {
    const count = piece.g.attributes.position.count;
    if (piece.fixture) fixture.fill(255, offset, offset + count);
    offset += count;
  }
  geometry.setAttribute('schoolFixture', new T.BufferAttribute(fixture, 1, true));
  shadeFaces(plants, lighting.material(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }), 'plants', cutaway));

  // The lobby glazing fills the south opening. The ceiling shader draws the open court.
  const plane = new T.PlaneGeometry(1, 1);
  for (const s of [-1, 1]) {
    ground.push(part(plane, '#eee8dc', 34.98 * s, 4, 0, 80, 8, 1, 0, 0, -s * Math.PI / 2));
    ground.push(part(plane, '#eee8dc', 23 * s, 4, 39.98, 24, 8, 1, 0, 0, Math.PI));
  }
  ground.push(part(plane, '#eee8dc', 0, 4, -39.98, 70, 8, 1));
  const { w, d } = tools.room;
  const floor = tools.flat(w, d, floorMap(tex, tools.room, solids, feet), 0, .025, 0, 0, -Math.PI / 2);
  lighting.material(floor.material, 'floor');
  group.add(floor);
  ground.push(part(plane, '#ebe8dd', 0, 8, 0, w, d, 1, Math.PI / 2));
  group.add(new T.Mesh(merge(ground), lighting.material(new T.MeshBasicMaterial({ vertexColors: true }), 'shell')));

  // One atlas for all destinations. These are game directions, not campus signage.
  labels.push({ label: 'EXIT', x: 0, y: 4, z: 39.89, turn: Math.PI, width: 3 });
  const names = [...new Set(labels.map(l => l.label))];
  const rowHeight = Math.floor(784 / names.length);
  const atlas = tex(1024, 1024, g => {
    g.fillStyle = '#18334a';
    g.fillRect(0, 0, 1024, 788);
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    names.forEach((name, i) => text(g, name, 512, (i + .5) * rowHeight, 54, '#ffffff', 495));
    // Walkthrough 14:38 and 17:02. The lattice uses the bottom strip
    // of the sign atlas instead of a mesh for each picket and oval.
    g.fillStyle = g.strokeStyle = '#242430';
    g.lineWidth = 9;
    for (const y of [804, 862, 1005]) g.fillRect(0, y, 1024, 13);
    for (let x = 0; x <= 1024; x += 48) g.fillRect(x, 865, 9, 146);
    for (let x = 0; x <= 1024; x += 128) {
      g.beginPath();
      g.ellipse(x, 840, 82, 27, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }, 1);
  const signs = labels.map(({ label, x, y, z, turn, width = 4.6 }) => {
    const p = new T.PlaneGeometry(width, .68), uv = p.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setX(i, .23 + .54 * uv.getX(i));
      uv.setY(i, 1 - (names.indexOf(label) * rowHeight + 2 + (1 - uv.getY(i)) * (rowHeight - 4)) / 1024);
    }
    return part(p, '#ffffff', x, y, z, 1, 1, 1, 0, 0, turn);
  });
  for (const { x, y, z, width, turn } of rails) {
    const p = new T.PlaneGeometry(width, .82), uv = p.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setX(i, uv.getX(i) * Math.min(.995, width / 6.4));
      uv.setY(i, (6 + 214 * uv.getY(i)) / 1024);
    }
    signs.push(part(p, '#ffffff', x, y, z, 1, 1, 1, 0, 0, turn));
  }
  const material = lighting.material(new T.MeshBasicMaterial({ map: atlas, alphaTest: .32 }), 'signs', cutaway);
  const refresh = addDisplays(tools, atlas, signs);
  group.add(new T.Mesh(merge(signs), material));
  personLights.origin.value[0] = group.position.x;
  personLights.origin.value[1] = group.position.z;
  const player = { x: 0, z: 0 };
  const animate = occupants({ ...tools, cutaway, playerPosition: () => player });
  const fixtures = tools.drawEnsiaFixtures(tools, material => lighting.material(material, 'doors', cutaway));
  group.userData.frame = (dt, minute, x, z, state, nearby) => {
    player.x = x;
    player.z = z;
    animate(dt, minute, state.doors, nearby);
    lighting.update(minute, state.lights, state.doors);
    fixtures.update(state);
    refresh();
  };
  tools.replaceShell?.();
}
