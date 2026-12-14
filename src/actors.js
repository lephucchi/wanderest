import data from '../assets/rig.bin'
import travellerLOD from '../assets/traveller-lod.bin'
import anLOD from '../assets/an-lod.bin'
import rig from '../assets/rig.json'
import actions from '../assets/actions.json'
import gait from '../assets/gait.json'
import * as T from 'three'
import { Batch, group, pi, tau, steel, shade, tint } from './art.js'
import { wood, leather } from './surfaces.js'
import { ground, clamp } from './physics.js'
const silver = 0xa2a6ad,
  gun = 0x596272,
  gold = 0xcaa46a,
  edge = 0xa46c2f,
  hide = 0x583120,
  green = 0x274039
function fillet(batch, points, r = 0.004, color = gold) {
  const line = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  const tube = new T.TubeGeometry(
    line,
    Math.max(6, points.length * 2),
    r,
    5,
    false,
  )
  batch.add(tube, color, 0, 0, 0, 1, 1, 1, 0, 0, 0, steel)
  tube.dispose()
}
export function roundGuard(parent) {
  const b = new Batch(parent)
  for (const [r, z, c, m] of [
    [0.395, 0, gun, steel],
    [0.384, 0.016, gold, steel],
    [0.365, 0.029, green, wood],
    [0.185, 0.047, edge, steel],
    [0.158, 0.061, gun, steel],
  ])
    b.cyl(c, 0, 0, z, r, 0.032, 1, 40, pi / 2, 0, 0, m)
  b.cyl(0x785135, 0, 0, -0.021, 0.373, 0.017, 1, 40, pi / 2)
  for (const s of [-1, 1]) b.box(hide, s * 0.15, 0, -0.04, 0.057, 0.604, 0.028)
  b.ball(silver, 0, 0, 0.083, 0.126, 0.126, 0.083, 2, 0, 0, 0, steel)
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24
    b.ball(
      gold,
      0.341 * Math.sin(a),
      0.341 * Math.cos(a),
      0.049,
      0.011,
      0.011,
      0.011,
      0,
      0,
      0,
      0,
      steel,
    )
    const knot = []
    for (let h = 0; h <= 6; h++) {
      const t = a + ((tau / 24) * h) / 6,
        r = 0.268 + 0.042 * Math.sin(t * 12)
      knot.push([r * Math.sin(t), r * Math.cos(t), 0.051])
    }
    fillet(b, knot, 0.0067, edge)
  }
  b.cyl(hide, 0, 0, -0.126, 0.018, 0.242, 1, 12, 0, 0, 0, leather)
  for (const k of [-1, 1])
    b.box(gun, 0, k * 0.109, -0.075, 0.032, 0.031, 0.119, 0, 0, 0, steel)
  for (const radius of [0.198, 0.218, 0.323, 0.35]) {
    const torus = new T.TorusGeometry(radius, 0.004, 5, 72)
    b.add(torus, gold, 0, 0, 0.054, 1, 1, 1, 0, 0, 0, steel)
  }
  for (let k = 0; k < 32; k++) {
    const a = (k * pi) / 16
    b.ball(
      edge,
      Math.sin(a) * 0.379,
      Math.cos(a) * 0.379,
      -0.021,
      0.008,
      0.008,
      0.008,
      1,
      0,
      0,
      0,
      steel,
    )
  }
  return b.finish(false)
}

const vec = (...p) => new T.Vector3(...p)
const lerp = T.MathUtils.lerp
export const palettes = [0x235052, 0x812f36, 0x394d7b, 0x67477b],
  hairs = [0x42241c, 0xad6632, 0xd1b78a, 0x232331],
  skins = [0xefb38b, 0xce926c, 0x935d43, 0x68412f]
function hairStyle(parent, long, color) {
  const b = new Batch(parent)
  // Tapered locks follow a swept elliptical scalp from the parting downwards.
  for (let j = 0; j < 66; j++) {
    const a = (j * tau) / 66,
      c = Math.cos(a),
      side = Math.sin(a),
      l = 0.5 + 0.5 * Math.sin(23 * j)
    let end = 1.88 - 0.67 * c + 0.18 * l
    if (c > 0.56) end -= 0.32 * Math.pow(c, 5) + 0.125 * Math.sin(4 * a)
    const pts = [],
      ix = []
    for (let k = 0; k <= 11; k++) {
      const u = k / 11,
        t = 0.04 + end * u,
        h = a + 0.37 * (1 - u) + 0.12 * Math.sin(4 * u + l)
      const R = 1 + 0.045 * l,
        tail =
          Math.max(0, u - 0.54) ** 2 *
          (long ? 0.96 : 0.33) *
          Math.max(0, 0.82 - c)
      const x = 0.106 * Math.sin(t) * Math.sin(h) * R + 0.025 * (1 - u),
        y = 0.126 * Math.cos(t) - tail,
        z = 0.127 * Math.sin(t) * Math.cos(h) * R - 0.084
      const width =
        (0.012 + 0.006 * l) * Math.pow(Math.sin(pi * (0.04 + u * 0.96)), 0.55)
      for (let q = 0; q < 6; q++) {
        const v = (q * tau) / 6,
          w = width * Math.cos(v),
          d = width * 0.54 * Math.sin(v)
        pts.push(
          x + w * Math.cos(h) + d * Math.sin(h),
          y + d * Math.cos(t),
          z - w * Math.sin(h) + d * Math.cos(h),
        )
        if (k) {
          const i = k * 6 + q,
            n = k * 6 + ((q + 1) % 6)
          ix.push(i - 6, i, n, i - 6, n, n - 6)
        }
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    geo.setIndex(ix)
    geo.computeVertexNormals()
    b.add(geo, tint(color, 0.68 + 0.75 * l), 0, 0, 0, 1, 1, 1)
  }
  b.ball(color, 0, 0.026, -0.102, 0.101, 0.097, 0.091, 2)
  if (long) {
    b.ball(color, 0, 0.038, -0.186, 0.076, 0.081, 0.069, 2)
    b.cyl(edge, 0, 0.012, -0.18, 0.074, 0.012, 1, 24, 0, 0, 0, steel)
  }
  const hair = b.finish(false)
  for (const m of hair.children) {
    m.material = m.material.clone()
    m.material.side = T.DoubleSide
  }
  return hair
}
// A bent felt brim lofted through matching rings. Keep all layers in the
// head batch, including the wheat spray and the folded band.
function wayfarer(b, npc) {
  const felt = 0x295052,
    rust = 0xc8532a
  function loft(rows, color) {
    const pts = [],
      indices = [],
      n = 56
    rows.forEach(([r, y, lean = 0], j) => {
      for (let i = 0; i < n; i++) {
        const a = (tau * i) / n,
          s = Math.sin(a),
          c = Math.cos(a)
        const curl =
          (r / 0.28) ** 2 *
          (0.029 * Math.sin(2 * a + 0.34) + 0.024 * s + 0.02 * c)
        pts.push(r * s + lean, y + curl, 0.99 * r * c - 0.085)
        if (j) {
          const k = j * n + i,
            l = j * n + ((i + 1) % n)
          indices.push(k - n, l - n, k, l - n, l, k)
        }
      }
    })
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    b.add(g, color, 0, 0, 0, 1, 1, 1)
    g.dispose()
  }
  if (!npc) {
    loft(
      [
        [0.083, 0.066],
        [0.212, 0.044],
        [0.278, 0.038],
        [0.279, 0.046],
        [0.213, 0.054],
        [0.141, 0.077],
        [0.127, 0.15, -0.01],
        [0.098, 0.193, -0.033],
        [0.064, 0.201, -0.04],
        [0, 0.177, -0.038],
      ],
      felt,
    )
    loft(
      [
        [0.28, 0.037],
        [0.281, 0.047],
        [0.273, 0.049],
      ],
      0xd99c53,
    )
    loft(
      [
        [0.144, 0.075],
        [0.139, 0.099],
        [0.14, 0.109],
        [0.136, 0.118],
      ],
      rust,
    )
  }
  const sign = npc ? -1 : 1
  const stem = (u) => [
    sign * (0.126 + 0.063 * u),
    0.091 + 0.19 * u - 0.058 * u * u,
    -0.032 - 0.24 * u,
  ]
  fillet(b, [0, 0.35, 0.62, 1].map(stem), 0.0024, gold)
  for (let i = 0; i < 10; i++) {
    const [x, y, z] = stem(0.42 + i * 0.057)
    b.ball(
      npc ? 0xffe5b2 : 0xeeb550,
      x,
      y + 0.008,
      z,
      0.008,
      0.026,
      0.006,
      1,
      -0.98,
      0,
      i % 2 ? 0.58 : -0.58,
    )
  }
}
export function person(scene, npc = false, style = {}) {
  const female = !!(npc || style.body),
    model = rig.models[+female],
    { joints, n, count } = model
  const off = female ? rig.models[0].n * 14 + rig.models[0].count * 2 : 0
  const view = new DataView(data.buffer, data.byteOffset + off)
  const root = group(scene),
    bone = [],
    bind = joints.map(([, x, y, z]) => vec(x, y, z))
  for (let i = 0; i < joints.length; i++) {
    const b = new T.Bone(),
      parent = joints[i][0]
    b.name = rig.names[i]
    b.position.copy(bind[i])
    if (parent >= 0) b.position.sub(bind[parent])
    ;(parent < 0 ? root : bone[parent]).add(b)
    bone.push(b)
  }
  root.updateMatrixWorld(true)
  const skeleton = new T.Skeleton(bone)
  const cloth = palettes[npc ? 1 : style.coat || 0],
    skin = skins[npc ? 0 : style.tone || 0],
    hair = hairs[npc ? 1 : style.hair || 0]
  const eye = bind[24],
    waist = bind[2].y,
    hip = bind[19].y,
    shoulder = bind[13].y
  const pos = [],
    ids = [],
    weights = [],
    rgb = [],
    tri = []
  function vertex(x, y, z, color, indices, values) {
    pos.push(x, y, z)
    rgb.push(...new T.Color(color).toArray())
    ids.push(...indices)
    weights.push(...values)
  }
  for (let i = 0; i < n; i++) {
    const o = 14 * i,
      x = view.getInt16(o, true) / 1e4,
      y = view.getInt16(o + 2, true) / 1e4,
      z = view.getInt16(o + 4, true) / 1e4
    const idx = Array.from({ length: 4 }, (_, k) => view.getUint8(o + 6 + k))
    const w = idx.map((_, k) => view.getUint8(o + 10 + k) / 255)
    const name = rig.names[idx[0]]
    const face = y > bind[6].y - 0.018 && Math.abs(x) < 0.14
    const hand = /wrist|finger/.test(name)
    let color = new T.Color(
      face || hand
        ? skin
        : y < 0.43
          ? 0x43291d
          : y < hip
            ? 0x322d32
            : /lowerarm/.test(name)
              ? 0x583725
              : cloth,
    )
    if (face) {
      const X = Math.abs(x),
        Y = y - eye.y
      if (z > eye.z - 0.022) {
        color.lerp(
          new T.Color(0xb1524e),
          Math.exp(-((X / 0.023) ** 2) - ((Y + 0.06) / 0.007) ** 2),
        )
        color.lerp(
          new T.Color(0xbe6860),
          0.36 *
            Math.exp(
              -(((X - 0.048) / 0.023) ** 2) - ((Y + 0.029) / 0.021) ** 2,
            ),
        )
        color.multiplyScalar(
          1 - 0.38 * Math.exp(-(((X - 0.032) / 0.025) ** 2) - (Y / 0.017) ** 2),
        )
      }
    }
    const smile =
      face && z > eye.z - 0.01
        ? Math.exp(-((Math.abs(y - eye.y + 0.06) / 0.015) ** 2)) *
          clamp(1 - Math.abs(x) / 0.034, 0, 1)
        : 0
    vertex(
      x,
      y + (y < eye.y - 0.06 ? 0.0026 : -0.001) * smile,
      z,
      color,
      idx,
      w,
    )
  }
  for (let i = 0; i < count; i++) tri.push(view.getUint16(n * 14 + i * 2, true))
  // Skinned layers share the body's spine weights. The split hem follows each thigh.
  function garment(rows, color, pleats = 0) {
    const offset = pos.length / 3
    rows.forEach(([y, w, d, center = 0], j) => {
      for (let k = 0; k < 64; k++) {
        const a = (tau * k) / 64,
          s = Math.sin(a),
          c = Math.cos(a),
          fold = 1 + pleats * Math.sin(12 * a + 0.8 * y)
        const leg = clamp((hip - y) * 2, 0, 0.86),
          spine = clamp((y - waist + 0.06) / 0.33, 0, 1)
        vertex(
          s * w * fold,
          y,
          center + d * c * fold,
          tint(color, 0.91 + 0.09 * Math.cos(a * 12)),
          [1, 5, s > 0 ? 19 : 48, 0],
          [(1 - leg) * (1 - spine), (1 - leg) * spine, leg, 0],
        )
        if (j) {
          const i = offset + j * 64 + k,
            h = offset + j * 64 + ((k + 1) % 64)
          tri.push(i - 64, h - 64, i, h - 64, h, i)
        }
      }
    })
  }
  const length = npc ? 0.64 : 0.225,
    hem = hip - length
  const width = npc ? 0.365 : 0.249
  garment(
    [
      [hem, width, width * 0.87],
      [hip - 0.095, 0.224, 0.168],
      [hip, 0.215, 0.156],
      [waist, 0.169, 0.138],
      [shoulder - 0.15, 0.21, 0.198, 0.018],
      [shoulder - 0.052, 0.222, 0.18, 0.016],
      [shoulder + 0.026, 0.179, 0.125],
      [shoulder + 0.086, 0.078, 0.09, 0.012],
    ],
    cloth,
    0.026,
  )
  for (const dy of [0, 0.026])
    garment(
      [
        [hem + dy, width + 0.004, width * 0.87 + 0.005],
        [hem + dy + 0.009, width + 0.004, width * 0.87 + 0.005],
      ],
      gold,
      0.026,
    )
  garment(
    [
      [waist - 0.055, 0.201, 0.172],
      [waist + 0.029, 0.194, 0.166],
    ],
    0x51311f,
  )
  garment(
    [
      [shoulder - 0.042, 0.266, 0.206],
      [shoulder + 0.029, 0.249, 0.178],
      [shoulder + 0.076, 0.129, 0.122, 0.01],
      [shoulder + 0.105, 0.095, 0.108, 0.013],
    ],
    npc ? 0xdbbf91 : 0x432329,
    0.035,
  )
  garment(
    [
      [shoulder - 0.049, 0.268, 0.21],
      [shoulder - 0.038, 0.268, 0.21],
    ],
    gold,
    0.035,
  )
  const geom = new T.BufferGeometry()
  for (const [name, array, size] of [
    ['position', pos, 3],
    ['color', rgb, 3],
    ['skinWeight', weights, 4],
  ])
    geom.setAttribute(name, new T.Float32BufferAttribute(array, size))
  geom.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
  geom.setIndex(tri)
  geom.computeVertexNormals()
  const original = geom.index
  let distant
  function distanceIndex() {
    const lod = female ? anLOD : travellerLOD
    const body = new Uint16Array(lod.buffer, lod.byteOffset, lod.byteLength / 2)
    const index = new Uint16Array(body.length + tri.length - count)
    index.set(body)
    index.set(original.array.subarray(count), body.length)
    return new T.BufferAttribute(index, 1)
  }
  const bodyMesh = new T.SkinnedMesh(
    geom,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.79,
      side: T.DoubleSide,
    }),
  )
  bodyMesh.frustumCulled = false
  bodyMesh.castShadow = true
  bodyMesh.receiveShadow = true
  root.add(bodyMesh)
  bodyMesh.bind(skeleton)
  const head = group(bone[9], 0, eye.y - bind[9].y, eye.z - bind[9].z)
  const hairRoot = hairStyle(head, npc || style.long, hair)
  const details = new Batch(head)
  wayfarer(details, npc)
  for (const s of [-1, 1]) {
    const x = eye.x * s
    details.ball(0xffefde, x, 0, 0, 0.014, 0.014, 0.014, 2)
    details.ball(0x36514a, x, 0.0005, 0.013, 0.006, 0.006, 0.0019, 2)
    details.ball(0x201616, x, 0.001, 0.014, 0.0033, 0.004, 0.002, 2)
    details.ball(0xffffff, x - 0.002, 0.003, 0.016, 0.0012, 0.0012, 0.001, 1)
    details.ball(
      hair,
      x,
      0.017,
      0.024,
      0.021,
      0.0028,
      0.005,
      2,
      0,
      s * 0.28,
      -s * 0.03,
    )
    details.ball(
      0x2c1c18,
      x,
      0.005,
      0.012,
      0.012,
      0.001,
      0.002,
      2,
      0,
      s * 0.1,
      s * 0.04,
    )
    details.ball(
      gold,
      s * 0.081,
      -0.045,
      -0.069,
      0.005,
      0.013,
      0.005,
      2,
      0,
      0,
      0,
      steel,
    )
  }
  details.finish(false)
  const embroidery = new Batch(bone[5])
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = s * (0.048 + 0.018 * j)
      fillet(
        embroidery,
        [
          [x * 0.65, -0.231, 0.192],
          [x, -0.115, 0.251],
          [x, 0, 0.237],
          [x * 1.47, 0.062, 0.202],
        ],
        0.0025,
        j === 0 ? gold : edge,
      )
    }
    for (let k = 0; k < 7; k++) {
      const a = (k + 1) * 0.181
      embroidery.ball(
        gold,
        s * 0.261 * Math.sin(a),
        shoulder - bind[5].y - 0.033,
        0.214 * Math.cos(a) - bind[5].z,
        0.006,
        0.007,
        0.006,
        1,
        0,
        0,
        0,
        steel,
      )
    }
  }
  // A half sun above two contour lines, embroidered across the back.
  const horizon = shoulder - bind[5].y - 0.128
  const stitch = (x, y) => [x, horizon + y, -0.185 - bind[5].z + 0.32 * x * x]
  fillet(
    embroidery,
    Array.from({ length: 13 }, (_, i) =>
      stitch(0.047 * Math.cos((i * pi) / 12), 0.044 * Math.sin((i * pi) / 12)),
    ),
    0.003,
    gold,
  )
  for (const i of [0, 1])
    fillet(
      embroidery,
      [-1, -0.5, 0, 0.5, 1].map((x) =>
        stitch((0.087 - i * 0.026) * x, -i * 0.017 + 0.004 * Math.sin(x * 4)),
      ),
      0.003,
      gold,
    )
  embroidery.finish(false)
  const buckle = new Batch(bone[2])
  buckle.box(gold, 0, -0.013, 0.182, 0.064, 0.053, 0.012, 0, 0, 0, steel)
  buckle.box(0x315251, 0, -0.013, 0.19, 0.039, 0.032, 0.01)
  buckle.box(hide, 0.134, -0.058, 0.134, 0.098, 0.112, 0.057, 0, 0.62)
  buckle.finish(false)
  const brooch = new Batch(bone[5])
  brooch.ball(
    gold,
    0,
    shoulder - bind[5].y,
    0.248,
    0.028,
    0.033,
    0.016,
    2,
    0,
    0,
    0,
    steel,
  )
  brooch.finish(false)
  const scarf = new Batch(bone[5], 0.12, shoulder - bind[5].y + 0.019, -0.13)
  for (let i = 0; i < 2; i++) {
    const pts = [],
      ix = []
    for (let j = 0; j <= 18; j++) {
      const u = j / 18
      for (let k = 0; k < 3; k++) {
        const v = k - 1
        pts.push(
          0.17 * u + 0.11 * Math.sin(3 * u) + v * 0.04,
          -u * (i ? 0.38 : 0.55) + 0.028 * v * u,
          -0.14 * Math.sin(3 * u) -
            u * (i ? 0.31 : 0.22) +
            0.022 * Math.sin(u * 10 + v),
        )
        const a = j * 3 + k
        if (j && k)
          ix.push(
            a - 4,
            a - 3,
            a,
            a - 4,
            a,
            a - 1,
            a,
            a - 3,
            a - 4,
            a - 1,
            a,
            a - 4,
          )
      }
    }
    const strip = new T.BufferGeometry()
    strip.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    strip.setIndex(ix.filter((_, i) => i % 12 < 6))
    strip.computeVertexNormals()
    strip.setIndex(ix)
    scarf.add(strip, i ? 0xe79d4c : npc ? 0x52857e : 0xb83e21, 0, 0, 0, 1, 1, 1)
    strip.dispose()
  }
  const tails = scarf.finish(false)
  for (const side of [0, 29]) {
    const boot = new Batch(bone[23 + side]),
      sole = -bind[23 + side].y
    boot.ball(0x4b2a19, 0, sole + 0.057, 0.067, 0.075, 0.065, 0.159, 2)
    boot.ball(0x271c14, 0, sole + 0.02, 0.064, 0.078, 0.027, 0.163, 2)
    boot.cyl(0x54301d, 0, 0.04, 0, 0.07, 0.155, 1.04, 18)
    boot.cyl(0x30201a, 0, 0.084, 0, 0.077, 0.025, 1, 20)
    boot.finish(false)
    const cuff = new Batch(bone[21 + side])
    cuff.cyl(hide, 0, -0.231, 0, 0.082, 0.264, 0.74, 20)
    for (const h of [-0.11, -0.214])
      cuff.cyl(edge, 0, h, 0, 0.08, 0.012, 1, 22, 0, 0, 0, steel)
    cuff.finish(false)
  }
  const shield = npc ? null : roundGuard(root)
  if (shield) {
    shield.scale.setScalar(0.71)
    shield.position.set(0.059, -0.05, 0.098)
    shield.rotation.set(0.025, 0.72, 0.03)
  }
  const hoeBatch = new Batch(bone[46], 0, -0.052, 0.04)
  hoeBatch.cyl(0x785135, 0, 0, 0.25, 0.017, 1.04, 1, 10, pi / 2)
  hoeBatch.box(gun, 0, -0.065, 0.745, 0.18, 0.16, 0.025, 0.23, 0, 0, steel)
  const hoe = hoeBatch.finish()

  const shadow = shade(scene, 1.13, 0.77, 0.88)
  const down = vec(0, -1, 0),
    axis = vec(1, 0, 0),
    q = new T.Quaternion(),
    turn = new T.Quaternion()
  const rest = bind.map((p, i) =>
    new T.Quaternion().setFromUnitVectors(
      bind[Math.min(i + 2, bind.length - 1)].clone().sub(p).normalize(),
      down,
    ),
  )
  let stride = 0,
    walk = 0
  return {
    root,
    shadow,
    setDistant(active) {
      if (active) distant ??= distanceIndex()
      geom.setIndex(active ? distant : original)
    },
    dispose() {
      scene.remove(root, shadow)
      skeleton.dispose()
      root.traverse((m) => {
        if (m.isMesh) m.geometry.dispose()
      })
      bodyMesh.material.dispose()
      shadow.material.dispose()
      hairRoot.children.forEach((m) => m.material.dispose())
    },
    pose(
      t,
      dt,
      b,
      facing,
      block = 0,
      bend = 0,
      clip = null,
      progress = 0,
      variant = 0,
    ) {
      const seated = clip === 'row'
      root.position.set(b.x, seated ? b.y - hip : b.y, b.z)
      root.rotation.y = facing
      shadow.position.set(b.x, ground(b.x, b.z) + 0.028, b.z)
      const speed = Math.hypot(b.vx, b.vz),
        run = clamp((speed - 3) / 2.7, 0, 1)
      walk = lerp(walk, Math.min(1, speed * 0.7), 1 - Math.exp(-dt * 14))
      stride = (stride + (dt * speed) / (1.68 + 0.81 * run)) % 1
      const cursor = stride * 36,
        i = Math.floor(cursor),
        j = (i + 1) % 36
      const frames = actions[clip],
        u = clamp(progress, 0, 1) * 31,
        weight = frames ? Math.min(1, u * 0.22, (31 - u) * 0.22) : 0
      const motion = (k) =>
        lerp(frames[Math.floor(u)][k], frames[Math.ceil(u)][k], u % 1)
      function angle(k, idle) {
        const cycle = (a) => lerp(a[i][k], a[j][k], cursor - i)
        const v = lerp(idle, lerp(cycle(gait[0]), cycle(gait[1]), run), walk)
        return weight ? lerp(v, motion(k), weight) : v
      }
      const strike = clip === 'strike' ? Math.sin(progress * pi) : 0
      const twist =
        strike * (variant === 2 ? -0.48 : variant === 3 ? 0.18 : 0.35)
      const working = clip === 'dig' || clip === 'gather'
      const lean = seated
        ? 0.08 + progress * 0.14
        : lerp(
            0.02 + 0.12 * walk + 0.008 * Math.sin(t * 2.3),
            weight ? motion(8) : 0,
            weight,
          )
      bone[0].position.y =
        bind[0].y -
        0.009 -
        0.18 * (working ? bend : 0) +
        0.028 * walk * Math.cos(4 * pi * stride)
      for (let k = 1; k <= 5; k++)
        bone[k].rotation.set(
          (lean + (variant === 3 ? 0.24 : 0) * strike) * 0.2,
          0.021 * walk * Math.sin(stride * tau) + twist * 0.2,
          0,
        )
      bone[9].rotation.set(
        0.052 - 0.65 * lean + 0.026 * Math.cos(t * 1.88),
        0.092 * Math.sin(t * 1.18),
        0,
      )
      hairRoot.rotation.z = 0.018 * Math.sin(t * 2)
      tails.rotation.x = 0.12 * Math.sin(t * 1.9) + 0.38 * walk
      tails.rotation.z = 0.11 * Math.sin(t * 1.33)
      hoe.visible = clip === 'dig'
      if (shield) shield.visible = !seated && !working && !style.resting
      for (const side of [0, 29]) {
        const s = side ? -1 : 1,
          k = side ? 4 : 0
        const thigh = seated ? -1.4 : angle(k, -0.082),
          knee = seated ? 0.89 : angle(k + 1, 0.164)
        const arm = seated
            ? -0.62 - progress * 0.36
            : angle(k + 2, 0.033) -
              (side
                ? strike * (variant === 3 ? 0.82 : variant === 4 ? 0.61 : 0.22)
                : 0),
          elbow = seated
            ? -0.88 + progress * 0.22
            : !side && !npc && !working && !style.resting
              ? -1.29
              : angle(k + 3, -0.23)
        function limb(id, rot, parent, spread) {
          q.setFromAxisAngle(axis, rot)
          if (spread)
            q.multiply(turn.setFromAxisAngle(vec(0, 0, 1), s * spread))
          q.multiply(rest[id + side])
          if (parent) q.premultiply(parent)
          bone[id + side].quaternion.copy(q)
        }
        limb(19, thigh, null, 0.038)
        limb(21, thigh + knee, bone[19 + side].quaternion.clone().invert())

        bone[23 + side].quaternion
          .copy(bone[19 + side].quaternion)
          .multiply(bone[21 + side].quaternion)
          .invert()
        limb(
          13,
          arm - lean,
          null,
          0.16 + 0.08 * walk + (side && variant === 2 ? 0.36 * strike : 0),
        )
        limb(
          15,
          arm + elbow - lean,
          bone[13 + side].quaternion.clone().invert(),
          0.035,
        )
        bone[17 + side].quaternion
          .copy(bone[13 + side].quaternion)
          .multiply(bone[15 + side].quaternion)
          .invert()
          .multiply(turn.setFromAxisAngle(axis, arm + elbow - lean))
          .multiply(rest[15 + side])
        for (let h = 25; h < 40; h++)
          bone[h + side].rotation.z =
            s * (side && clip !== 'strike' ? 0.08 : 0.28)
      }
      if (shield?.visible) {
        bone[17].getWorldPosition(shield.position)
        root.worldToLocal(shield.position)
        shield.position.x += 0.095
        shield.position.z += 0.12
      }
    },
  }
}
