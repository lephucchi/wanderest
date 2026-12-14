import { Batch, glow } from '../art.js'
import { ground, trunk, wall } from '../physics.js'
import { sites } from './east.js'

export function landmarks(scene, e) {
  const b = new Batch(scene)
  const gold = 0xffc75b,
    blue = 0x69ffed,
    moss = 0x385847
  for (const [x, z, h] of [
    [12.6, -10.6, 4],
    [13.1, -11.6, 5],
    [15.3, -11.7, 5],
    [14, -11, 4],
    [14.8, -9, 3.7],
    [11, -11.9, 4.2],
    [9.4, -6.6, 3.4],
  ]) {
    const y = ground(x, z)
    trunk(x, z, 0.19, h)
    b.cyl(0x523229, x, y + h * 0.44, z, 0.22, h, 0.4, 7)
    for (let i = 0; i < 4; i++)
      b.cyl(
        i % 2 ? 0x234b45 : 0x386450,
        x,
        y + h * (0.51 + i * 0.15),
        z,
        1.18 - i * 0.18,
        h * 0.47,
        0.01,
        8,
      )
  }
  const forest = sites.grove,
    y = ground(forest.x, forest.z)
  b.cyl(0x7c5136, forest.x, y + 0.46, forest.z, 0.08, 1, 1, 6)
  b.ball(blue, forest.x, y + 1, forest.z, 0.13, 0.2, 0.13, 1, 0, 0, 0, glow)
  for (let i = 0; i < 7; i++) {
    const x = forest.x + i * 0.19,
      z = forest.z + i * 0.35
    b.ball(
      0xbddcd8,
      x,
      ground(x, z) + 0.035,
      z,
      0.087,
      0.048,
      0.146,
      1,
      0,
      0.63,
      0,
    )
  }
  const arch = ground(18, 2)
  for (const s of [-1, 1]) {
    const x = 18 + s * 1.35
    trunk(x, 2, 0.38, 3.6)
    for (let i = 0; i < 6; i++)
      b.box(
        i % 2 ? 0x867b71 : 0x756f69,
        x,
        arch + 0.2 + i * 0.51,
        2,
        0.66,
        0.49,
        0.69,
        0,
        0.04 * i,
      )
    b.box(moss, x, arch + 2.99, 2, 0.92, 0.24, 0.88)
    b.beam(0xaa9280, [x, arch + 3.18, 2], [18, arch + 3.83, 2], 0.48, 0.66)
  }
  b.box(0x534d51, 18, arch + 0.71, 2, 1.32, 1.56, 0.42)
  wall(18, 2, 1.32, 0.42, 1.55)
  for (let i = -1; i <= 1; i++)
    b.ball(
      gold,
      18 + i * 0.37,
      arch + 1.06,
      2,
      0.131,
      0.21,
      0.28,
      0,
      0,
      0,
      0,
      glow,
    )
  // Keep the silhouette in both tiers. Swap only the scanned stone details.
  const detail = new Batch(scene),
    distant = new Batch(scene)
  function rock(x, y, z, scale, angle) {
    detail.stone(x, y, z, scale, angle, true)
    distant.stone(x, y, z, scale, angle, false)
  }
  const cave = ground(18, -10)
  for (const s of [-1, 1]) {
    const x = 18 + s * 1.93
    wall(x, -10, 1.05, 4.3, 3.5)
    for (let j = 0; j < 4; j++) {
      const z = -11.6 + j * 1.1
      b.ball(
        j % 2 ? 0x5a5151 : 0x474351,
        x,
        cave + 1,
        z,
        0.75,
        2.15,
        0.99,
        1,
        0,
        j * 0.2,
        s * 0.08,
      )
      rock(x, ground(x, z), z, 1.44, j)
      rock(x, cave + 2.35, z, 1.12, j)
      b.cyl(
        0x878394,
        x - s * 0.81,
        cave + 2.59,
        -11.6 + j * 1.1,
        0.23,
        0.93,
        0,
        6,
        Math.PI,
      )
    }
  }
  wall(18, -11.85, 3.7, 0.55, 3)
  b.ball(0x302e42, 18, cave + 1, -12, 2.4, 2.2, 0.62, 1)
  b.ball(0x524f5e, 18, cave + 3.22, -10, 2.85, 0.72, 2.95, 1)
  for (let i = 0; i < 5; i++) {
    rock(16 + i, cave + 2.87, -8.25, 1.33 + (i % 2) * 0.31, i)
    b.ball(
      moss,
      16 + i,
      cave + 3.51,
      -8.46,
      0.77,
      0.21,
      0.54,
      1,
      0,
      0,
      0.08 * i,
    )
  }
  for (let i = 0; i < 10; i++) {
    const x = 11 + Math.sin(i * 0.628) * 1.06,
      z = 16 + Math.cos(i * 0.628) * 1.06
    b.cyl(0xebe0bd, x, ground(x, z) + 0.13, z, 0.045, 0.27)
    b.ball(0xd76335, x, ground(x, z) + 0.26, z, 0.156, 0.093, 0.156, 1)
  }
  const terrain = b.finish(false),
    close = detail.finish(false),
    far = distant.finish(false)
  for (const m of terrain.children)
    scene.userData.staticBatches.push(m.geometry)
  function chest({ x, z }) {
    const c = new Batch(scene, x, ground(x, z), z)
    c.box(0x86401d, 0, 0.3, 0, 1, 0.59, 0.68)
    for (const s of [-1, 1])
      c.box(0xc29450, s * 0.32, 0.31, 0, 0.088, 0.62, 0.72)
    c.box(gold, 0, 0.41, 0.35, 0.15, 0.17, 0.05, 0, 0, 0, glow)
    c.ball(blue, 0, 0.95, 0, 0.08, 0.145, 0.08, 0, 0, 0, 0, glow)
    return c.finish(false)
  }
  const box = chest(sites.cave),
    cache = chest(sites.cache)
  return (p) => {
    terrain.visible = p.x > -1
    const d2 = (p.x - 18) ** 2 + (p.z + 10) ** 2
    close.visible = d2 < (close.visible ? 36 : 25)
    far.visible = terrain.visible && !close.visible
    box.visible = !(e.opened & 1) && p.x > 3 && p.z < 5
    cache.visible = !(e.opened & 2) && p.z > 10 && p.x > 6
  }
}
