// Two-phase solver (built on make.fun's two-phase 1.0.0 / cubejs 1.3.2, MIT, see NOTICE). Each cube is searched
// from six views (three axes up, each also as the inverse cube), the views sharing the best length found so far,
// in rounds of growing node budgets. Deterministic: the search counts nodes, never the clock.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { rotateFacelets, moveBack, inverse, VIEWS } from './orient.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const BUDGET = Number(process.env.SOLVER_NODES ?? 0) || 85_000_000; // nodes per cube (85M nodes a cube, about 28 s locally for 10 cubes, well inside the 60 s wall), all views and rounds
const ROUNDS = [1, 3, 12]; // share of the budget per round (each view gets share/6)
const invMove = (m) => m - (m % 3) + [2, 1, 0][m % 3];

function solveCube(cube) {
  const s = cube.toFacelets();
  const views = [];
  for (const g of VIEWS) {
    const c = Cube.fromFacelets(rotateFacelets(s, g));
    views.push({ c, g, inv: false });
    views.push({ c: inverse(c), g, inv: true });
  }
  let best = null;
  const total = ROUNDS.reduce((a, b) => a + b, 0);
  for (const share of ROUNDS) {
    const nodes = Math.floor((BUDGET * share) / total / views.length);
    for (const v of views) {
      const maxLength = best ? best.length - 1 : 24;
      if (maxLength < 1) break;
      const { moves } = solve(v.c, { maxLength, nodes, first: false });
      if (!moves) continue;
      let sol = v.inv ? moves.slice().reverse().map(invMove) : moves;
      sol = sol.map((m) => moveBack(m, v.g));
      if (cube.clone().apply(sol).isSolved() && (!best || sol.length < best.length)) best = sol;
    }
  }
  if (!best) best = solve(cube, { maxLength: 24, first: true }).moves ?? [];
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  const moves = cube === null ? [] : cube.isSolved() ? [] : solveCube(cube);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
