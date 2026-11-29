// Whole-cube rotations and inversion of a cube state, so the two-phase search can look at a cube from 6 views
// (3 axes, each with the cube's inverse). Derived from 3D facelet coordinates, checked against the face turns.
import { Cube, FACES } from './cube.mjs';

// Face frames: normal, right, down (x toward R, y toward U, z toward F), as the header's net reads each face.
const FR = {
  U: [[0, 1, 0], [1, 0, 0], [0, 0, 1]],
  R: [[1, 0, 0], [0, 0, -1], [0, -1, 0]],
  F: [[0, 0, 1], [1, 0, 0], [0, -1, 0]],
  D: [[0, -1, 0], [1, 0, 0], [0, 0, -1]],
  L: [[-1, 0, 0], [0, 0, 1], [0, -1, 0]],
  B: [[0, 0, -1], [-1, 0, 0], [0, -1, 0]],
};
const key = (p) => p.join(',');
const POS = [];
const IDX = new Map();
for (let f = 0; f < 6; f++) {
  const [n, r, d] = FR[FACES[f]];
  for (let i = 0; i < 9; i++) {
    const row = (i / 3) | 0, col = i % 3;
    const p = [0, 1, 2].map((a) => 3 * n[a] + 2 * ((col - 1) * r[a] + (row - 1) * d[a]));
    POS.push(p);
    IDX.set(key(p), 9 * f + i);
  }
}
const NORMAL = FACES.split('').map((c) => FR[c][0]);
const faceOf = (v) => NORMAL.findIndex((n) => n[0] === v[0] && n[1] === v[1] && n[2] === v[2]);

// Quarter rotations (clockwise looking at the +axis face): x about R, y about U, z about F.
const ROT = {
  x: ([a, b, c]) => [a, c, -b],
  y: ([a, b, c]) => [-c, b, a],
  z: ([a, b, c]) => [b, -a, c],
};

/** g: a function on vectors. Returns {perm: facelet i -> facelet j, face: face f -> face g(f)}. */
function table(g) {
  const perm = POS.map((p) => IDX.get(key(g(p))));
  const face = NORMAL.map((n) => faceOf(g(n)));
  return { perm, face };
}

/** The facelet string of the cube seen after rotating it by g. */
export function rotateFacelets(s, g) {
  const { perm, face } = table(g);
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[perm[i]] = FACES[face[FACES.indexOf(s[i])]];
  return out.join('');
}

/** Maps a move of the rotated view back to the original cube: its face through g's inverse. */
export function moveBack(m, g) {
  const { face } = table(g);
  const f = face.indexOf((m / 3) | 0);
  return f * 3 + (m % 3);
}

export function inverse(c) {
  const r = new Cube();
  for (let i = 0; i < 8; i++) { r.cp[c.cp[i]] = i; r.co[c.cp[i]] = (3 - c.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { r.ep[c.ep[i]] = i; r.eo[c.ep[i]] = c.eo[i]; }
  return r;
}

const compose = (...fs) => (v) => fs.reduceRight((acc, f) => f(acc), v);
export const ID = (v) => v;
// Views that put a different axis up: identity, x (F->U... the R-L axis stays), z.
export const VIEWS = [ID, compose(ROT.x), compose(ROT.z)];
export { ROT };
