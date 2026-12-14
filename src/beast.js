import { spirit } from './monsters/models.js'
import * as T from 'three'
import { Batch, glow, shade } from './art.js'
import { ground } from './physics.js'

// A floating, antlered woodland mask with a mantle of overlapping scales.
function sculpt(scene, boss) {
  const b = new Batch(scene),
    bone = boss ? 0xaf6531 : 0xe4c78b
  b.ball(0x222435, 0, 0, 0, 0.51, 0.55, 0.39, 2)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const a = i * 0.4
      b.ball(
        boss ? (i % 2 ? 0x86301c : 0xc5602d) : i % 2 ? 0x205359 : 0x32716b,
        s * (0.31 + 0.21 * Math.sin(a)),
        0.17 - 0.067 * i,
        -0.18 + 0.045 * i,
        0.145,
        0.33,
        0.17,
        1,
        -0.35,
        0,
        s * (0.84 - a * 0.14),
      )
    }
    b.ball(
      bone,
      0.128 * s,
      0.05,
      0.32,
      0.195,
      0.354,
      0.13,
      2,
      0.04,
      0,
      -0.32 * s,
    )
    b.ball(
      0x211922,
      0.16 * s,
      0.087,
      0.437,
      0.115,
      0.066,
      0.035,
      1,
      0,
      0,
      0.38 * s,
    )
    b.ball(
      0xff8131,
      0.16 * s,
      0.088,
      0.469,
      0.064,
      0.025,
      0.022,
      1,
      0,
      0,
      0.38 * s,
      glow,
    )
    if (boss) {
      for (let i = 0; i < 5; i++) {
        const a = 0.18 + i * 0.31
        b.cyl(
          i % 2 ? 0x632528 : 0xc98933,
          s * 0.56 * Math.sin(a),
          0.56 * Math.cos(a),
          -0.05,
          0.12,
          0.68 - i * 0.05,
          0.04,
          7,
          0,
          0,
          -s * a,
        )
        b.cyl(
          0xe4c78b,
          s * (0.06 + 0.06 * i),
          -0.33,
          0.3,
          0.044,
          0.51 - i * 0.062,
          0.04,
          7,
          Math.PI,
          0,
          s * 0.14,
        )
      }
      b.ball(
        0xff6d31,
        0.285 * s,
        -0.052,
        0.374,
        0.047,
        0.017,
        0.025,
        1,
        0,
        0,
        0.65 * s,
        glow,
      )
      continue
    }
    b.beam(0x966044, [s * 0.18, 0.24, 0.07], [s * 0.52, 0.63, 0], 0.105, 0.12)
    for (const [x, y, X, Y] of [
      [0.48, 0.59, 0.41, 0.99],
      [0.5, 0.62, 0.73, 0.78],
      [0.73, 0.78, 0.8, 1.03],
      [0.44, 0.82, 0.29, 0.89],
    ]) {
      b.beam(bone, [x * s, y, 0], [X * s, Y, 0.045], 0.056, 0.056)
    }
  }
  b.ball(0xb98147, 0, -0.122, 0.422, 0.093, 0.23, 0.097, 1, -0.23)
  b.ball(0xffc564, 0, 0.31, 0.4, 0.05, 0.089, 0.038, 0, 0, 0, 0, glow)
  return b.finish(false)
}
export function mask(scene) {
  const models = [],
    shadow = shade(scene, 1.6, 1.3, 0.85)
  const ring = new T.Mesh(
    new T.RingGeometry(0.89, 1, 64),
    new T.MeshBasicMaterial({
      color: 0xff4827,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
  )
  ring.rotation.x = -Math.PI / 2
  scene.add(ring)
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(0.045),
    new T.MeshBasicMaterial({ color: 0xffcf65 }),
    10,
  )
  const matrix = new T.Matrix4()
  sparks.frustumCulled = false
  scene.add(sparks)
  let active = null
  return (m, p, t) => {
    if (m && !models[m.index])
      models[m.index] =
        m.index < 2 ? sculpt(scene, m.index === 1) : spirit(scene, m.index)
    sparks.visible = !!m?.hit
    if (sparks.visible) {
      const r = (0.22 - m.hit) * 4
      for (let i = 0; i < 10; i++) {
        matrix.makeTranslation(
          m.x + r * Math.sin(i * 2.4),
          ground(m.x, m.z) + 1.2 + r * ((i % 4) - 0.8),
          m.z + r * Math.cos(i * 2.4),
        )
        sparks.setMatrixAt(i, matrix)
      }
      sparks.instanceMatrix.needsUpdate = true
    }
    if (active && active !== models[m?.index]) active.visible = false
    active = m ? models[m.index] : null
    if (active) active.visible = (m.x - p.x) ** 2 + (m.z - p.z) ** 2 < 441
    shadow.visible = !!m && models[m.index].visible
    ring.visible = m?.phase === 'wind'
    if (!m) return
    const root = models[m.index]
    const y = ground(m.x, m.z)
    shadow.position.set(m.x, y + 0.05, m.z)
    root.position.set(
      m.x,
      y + 1.23 + 0.095 * Math.sin(t * 3) + (ring.visible ? 0.22 : 0) - m.hit,
      m.z,
    )
    root.rotation.set(
      m.phase === 'recover' || m.phase === 'stagger' ? 0.52 : -m.hit,
      m.heading,
      m.hit * 1.4 +
        (m.index === 4 ? t * 3 : m.index === 2 ? 0.16 * Math.sin(t * 9) : 0),
      'YXZ',
    )
    root.scale.setScalar(
      (m.index === 1 ? (m.stage === 2 ? 1.16 : 1.02) : 0.79) *
        (1 + 0.025 * Math.sin(t * 4)),
    )
    if (ring.visible) {
      const { targetX: x, targetZ: z } = m
      ring.position.set(x, ground(x, z) + 0.12, z)
      ring.rotation.y = -Math.atan((ground(x + 1, z) - ground(x - 1, z)) * 0.5)
      ring.scale.setScalar(m.range)
      ring.material.color.setHex(m.stage === 2 ? 0xff2071 : 0xff4827)
      ring.material.opacity = 0.6 + 0.36 * Math.sin(t * 19)
    }
  }
}
