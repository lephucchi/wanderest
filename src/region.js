import { Batch, pi, tau, glow, steel } from './art.js'
import { ground, wall, trunk } from './physics.js'
import { oldWall, roofTiles, chalk } from './surfaces.js'
const wood = 0x785135,
  beam = 0x402923,
  gold = 0xdca95c
export function region(scene, state) {
  const land = new Batch(scene)
  for (const [x, z] of [
    [-17.6, 1],
    [-18.5, 0.1],
    [-18, 2],
    [-17, 2.64],
    [-19, -1],
  ]) {
    const size = 1.16 + 0.57 * Math.cos(z * 2)
    land.stone(x, ground(x, z), z, size, x, true)
    trunk(x, z, size * 0.51, 1.26)
  }
  for (const [x, z] of [
    [-16, -9],
    [16, 12],
  ]) {
    const y = ground(x, z),
      tower = x < 0
    const b = new Batch(scene, x, y, z)
    b.cyl(0x908e80, 0, -0.12, 0, 2.48, 0.66, 0.88, 16, 0, 0, 0, oldWall)
    if (tower) {
      b.cyl(0x928977, 0, 2.52, 0, 1.43, 5, 0.92, 16, 0, 0, 0, oldWall)
      for (const h of [0.32, 3.73, 4.89])
        b.cyl(0xa59d91, 0, h, 0, 1.53, 0.26, 1, 16, 0, 0, 0, oldWall)
      for (let j = 0; j < 12; j++) {
        const a = (j * pi) / 6,
          X = Math.sin(a),
          Z = Math.cos(a)
        b.box(
          0x948571,
          X * 1.26,
          5.29,
          Z * 1.26,
          0.42,
          0.59,
          0.46,
          0,
          a,
          0,
          oldWall,
        )
        b.box(0x211e1b, X * 1.387, 2.99, Z * 1.387, 0.18, 0.87, 0.07, 0, a)
      }
      b.box(beam, 0, 1, 1.42, 1.16, 1.86, 0.13)
      b.box(0x907249, 0, 1.17, 1.52, 1, 0.74, 0.09)
      b.cyl(beam, 0, 5.64, 0, 0.052, 3)
      b.box(0x9f3931, 0.694, 6.5, 0, 1.36, 0.74, 0.04, 0.1, 0.33, -0.12)
      trunk(x, z, 1.45, 5.5)
    } else {
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) * pi) / 4
        b.cyl(
          0xaaa593,
          1.67 * Math.sin(a),
          1.66,
          1.67 * Math.cos(a),
          0.156,
          3,
          0.81,
          10,
          0,
          0,
          0,
          oldWall,
        )
      }
      b.cyl(beam, 0, 3.15, 0, 2.22, 0.27, 1, 8)
      b.cyl(0x346065, 0, 4.04, 0, 2.4, 1.68, 0.016, 8, 0, 0, 0, roofTiles)
      b.cyl(gold, 0, 4.97, 0, 0.078, 0.86, 0.3, 8, 0, 0, 0, steel)
      b.cyl(0xa68d6b, 0, 0.54, 0, 0.44, 0.84, 0.72, 12, 0, 0, 0, oldWall)
      trunk(x, z, 1.36, 4.8)
    }
    b.finish()
  }
  const relic = new Batch(scene, 16, ground(16, 12) + 1.42, 12)
  relic.ball(0x77ffdf, 0, 0, 0, 0.18, 0.34, 0.18, 0, 0, 0, 0, glow)
  const crystal = relic.finish(false)
  for (let j = 0; j < 50; j++) {
    const x = 19.7 * Math.sin(j * 32.321),
      z = 3 + 14 * Math.cos(j * 2.73)
    if (
      (Math.abs(x) < 12 && z < 10) ||
      Math.hypot(x + 9, z - 13) < 5 ||
      Math.abs(x - 7) < 3
    )
      continue
    land.stone(x, ground(x, z), z, 0.3 + 0.18 * Math.sin(j), j, false)
  }
  for (const m of land.finish(false).children)
    scene.userData.staticBatches.push(m.geometry)
  // Reserve one level building plot, facing the garden.
  const y = ground(-9, 13)
  wall(-9, 13, 4.2, 3.84, 4.9)
  const layer = () => new Batch(scene, -9, y, 13)
  const survey = layer(),
    base = layer(),
    frame = layer(),
    finish = layer()
  for (const s of [-1, 1]) {
    for (const k of [-1, 1])
      survey.box(wood, s * 2, 0.43, k * 1.8, 0.098, 0.96, 0.098)
    survey.box(gold, 0, 0.656, 1.8 * s, 4, 0.024, 0.024)
    survey.box(gold, 2 * s, 0.656, 0, 0.024, 0.024, 3.6)
  }
  base.box(0xa19683, 0, -0.078, 0, 4.34, 0.82, 3.82, 0, 0, 0, oldWall)
  for (let k = 0; k < 10; k++)
    base.box(wood, 0, 0.36, (k - 4.5) * 0.354, 4.04, 0.098, 0.345)
  for (let k = 0; k < 3; k++)
    base.box(
      0xa79c86,
      0,
      0.04 + k * 0.116,
      -2.36 + k * 0.19,
      1.44,
      0.15,
      0.33,
      0,
      0,
      0,
      oldWall,
    )
  for (const s of [-1, 1]) {
    for (const k of [-2, -0.56, 0.56, 2])
      frame.box(beam, k, 1.61, s * 1.8, 0.153, 2.56, 0.153)
    for (const h of [0.49, 2.64]) {
      frame.box(wood, 0, h, s * 1.81, 4.24, 0.15, 0.16)
      frame.box(wood, s * 2, h, 0, 0.16, 0.15, 3.71)
    }
    for (let k = -2; k <= 2; k++)
      frame.beam(wood, [0, 4.11, k * 0.94], [s * 2.32, 2.59, k * 0.94], 0.152)
    finish.box(0xe4cc9b, s * 1.97, 1.54, 0, 0.11, 2.28, 3.55, 0, 0, 0, chalk)
    finish.box(
      state.roof ? 0x365355 : 0x974e35,
      s * 1.17,
      3.38,
      0,
      2.94,
      0.22,
      4.63,
      0,
      0,
      -s * 0.584,
      roofTiles,
    )
    finish.box(beam, s * 1.32, 1.66, -1.87, 0.89, 1.14, 0.092)
    finish.box(
      0xffcf7a,
      s * 1.32,
      1.66,
      -1.93,
      0.724,
      0.95,
      0.04,
      0,
      0,
      0,
      glow,
    )
    finish.box(wood, s * 1.32, 1.66, -1.98, 0.055, 0.99, 0.05)
    finish.box(wood, s * 1.32, 1.66, -1.98, 0.76, 0.061, 0.05)
    for (let k = 0; k < 10; k++)
      finish.box(wood, 0, 2.72 + k * 0.14, s * 1.8, 4 - 0.39 * k, 0.137, 0.108)
    finish.box(0xe5cda8, 0, 1.52, s * 1.757, 3.96, 2.34, 0.064, 0, 0, 0, chalk)
  }
  finish.box(wood, 0, 1.44, -1.86, 1.03, 2.07, 0.13)
  finish.ball(gold, -0.31, 1.31, -1.974, 0.056, 0.056, 0.056, 1)
  finish.box(0x8c7664, -1.41, 3.52, 1, 0.58, 2.52, 0.56, 0, 0, 0, oldWall)
  const layers = [survey, base, frame, finish].map((b) => b.finish())
  return (t) => {
    layers.forEach(
      (o, i) => (o.visible = i === 0 ? state.home === 0 : i <= state.home),
    )
    crystal.rotation.y = t
    crystal.visible = state.story < 2
  }
}
