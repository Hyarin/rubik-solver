# Rubik's Cube solver (make.fun rubiks-cube-solver-01)

A two-phase solver (based on make.fun's two-phase 1.0.0 / cubejs 1.3.2, MIT) that searches each cube from six views (three axes, each also as the inverse) with a fixed node budget. It is deterministic.

Run: `MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts`

Practice set score: 728,407 (house baseline: 564,967).
