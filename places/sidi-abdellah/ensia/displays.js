// Session-local writing. Use the unused left margin of the sign atlas.
export const boards = [
  { name: 'TD', x: 34.63, y: 3.86, z: 6.15, turn: -Math.PI / 2, width: 2, height: 2 },
  { name: 'Lab', x: -34.63, y: 2.56, z: -8.2, turn: Math.PI / 2, width: 4.7, height: 1.65 },
  { name: 'Amphitheatre', x: 0, y: 3.2, z: -39.65, turn: 0, width: 7.7, height: 2.5 },
];
export const computers = [];
for (const row of [-14, -9.55]) for (const bank of [-29.3, -16.7]) {
  for (const dx of [-2.35, 0, 2.35]) computers.push({
    x: bank + dx, z: row - .36, y: 1.74, width: 1.13, height: .60, turn: 0,
  });
}

export function addDisplays({ T, part }, atlas, signs) {
  const screens = [...boards, ...computers];
  let dirty = true;
  const draw = screens.map((screen, i) => {
    const board = i < boards.length;
    const { x, y, z, width, height, turn } = screen;
    const left = board ? 6 : 6 + (i % 3) * 72;
    const top = board ? 6 + i * 160 : 490 + Math.floor((i - 3) / 3) * 70;
    const w = board ? 212 : 66, h = board ? 150 : 54;
    const plane = new T.PlaneGeometry(width, height), uv = plane.attributes.uv;
    for (let j = 0; j < uv.count; j++) {
      uv.setXY(j, (left + 2 + uv.getX(j) * (w - 4)) / 1024,
        1 - (top + 2 + (1 - uv.getY(j)) * (h - 4)) / 1024);
    }
    signs.push(part(plane, '#ffffff', x, y, board ? z : z + .096, 1, 1, 1, 0, 0, turn));
    let last;
    return () => {
      const value = board ? screen.text || '' : !!screen.on;
      if (last === value) return;
      last = value;
      const g = atlas.image.getContext('2d');
      g.save();
      g.translate(left, top);
      g.fillStyle = board ? '#e6e8e4' : value ? '#116895' : '#3b4651';
      g.fillRect(0, 0, w, h);
      g.fillStyle = board ? '#144986' : '#d6fff4';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      if (board) {
        g.font = 'bold 24px sans-serif';
        value.split('\n').forEach((line, j) => g.fillText(line, 6, 21 + j * 27, 199));
      } else if (value) {
        g.font = 'bold 14px sans-serif';
        g.fillText('ENSIA', 9, 22);
        g.fillRect(10, 36, 45, 3);
      }
      g.restore();
      dirty = true;
    };
  });
  return () => {
    for (const paint of draw) paint();
    if (dirty) atlas.needsUpdate = true;
    dirty = false;
  };
}
