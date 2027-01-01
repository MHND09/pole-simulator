import { ENSIA_FIXTURE_IDS, ENSIA_FIXTURES, createEnsiaFixtureState } from '@pole/shared';

/** Plain game fixtures fitted to the openings of the playable floor plan. */
export function drawEnsiaFixtures({ T, group, part, merge, box }, shade) {
  const cube = box(1, 1, 1), switchParts = [];
  const material = new T.MeshBasicMaterial({ vertexColors: true });
  shade(material);
  const panel = (axis, colour, x, y, z, width, height, depth) =>
    part(cube, colour, x, y, z, axis === 'x' ? width : depth, height, axis === 'x' ? depth : width);

  const doors = {}, rockers = {};
  let vertices = 0;
  function switchPart(piece) {
    const start = vertices;
    vertices += piece.g.attributes.position.count;
    switchParts.push(piece);
    return [start, vertices];
  }
  for (const id of ENSIA_FIXTURE_IDS) {
    const { axis, solid: [x, z, w, d, h], switches } = ENSIA_FIXTURES[id];
    const span = axis === 'x' ? w : d, thickness = axis === 'x' ? d : w;
    const leaves = [];
    for (const sign of [-1, 1]) {
      const leaf = sign * span / 4;
      const handle = sign * .27;
      leaves.push(panel(axis, '#858c89', x + (axis === 'x' ? leaf : 0), h / 2,
        z + (axis === 'z' ? leaf : 0), span / 2 - .026, h, thickness - .04));
      leaves.push(panel(axis, '#303a3a', x + (axis === 'x' ? handle : 0), 1.22,
        z + (axis === 'z' ? handle : 0), .13, .42, thickness + .03));
    }
    rockers[id] = switches.map(({ x: sx, z: sz }, i) => {
      const outward = i ? .055 : -.055;
      switchPart(panel(axis, '#eeeae0', sx, 1.47, sz, .26, .32, .09));
      return switchPart(panel(axis, '#ffffff', sx + (axis === 'z' ? outward : 0), 1.47,
        sz + (axis === 'x' ? outward : 0), .12, .17, .045));
    });

    doors[id] = new T.Mesh(merge(leaves), material);
    group.add(doors[id]);
  }
  const controls = merge(switchParts), colours = controls.attributes.color;
  group.add(new T.Mesh(controls, material));

  const on = new T.Color('#44815b'), off = new T.Color('#42474a'), shown = {};

  function update(state) {
    for (const id of ENSIA_FIXTURE_IDS) {
      doors[id].visible = !state.doors[id];
      const light = state.lights[id];
      if (shown[id] === light) continue;
      shown[id] = light;
      const colour = light ? on : off;
      // The merge helper stores vertex colours as normalized bytes in r128.
      for (const [start, end] of rockers[id]) for (let i = start; i < end; i++) {
        colours.setXYZ(i, colour.r * 255, colour.g * 255, colour.b * 255);
      }
      colours.needsUpdate = true;
    }
  }
  update(createEnsiaFixtureState());
  return { update };
}
