import * as T from 'three'
import { Batch, pi, tau, tint } from './art.js'
import { trunk, terrainHeight as ground } from './physics.js'
import { bark } from './surfaces.js'
let seed = 934
const r = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
const wind = { value: 0 },
  quad = new T.PlaneGeometry()
const up = new T.Vector3(0, 1, 0)
function foliage(kind) {
  const cn = document.createElement('canvas')
  cn.width = cn.height = kind === 'fir' ? 512 : 256
  const c = cn.getContext('2d')
  c.scale(cn.width / 256, cn.height / 256)
  function branch(x, y, xx, yy, w, color) {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(xx, yy)
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
  if (kind === 'fir') {
    branch(128, 256, 128, 16, 5, '#777')
    for (let i = 0; i < 60; i++) {
      const y = i * 3.58 + 9,
        u = Math.min(1, y / 192),
        sign = i % 2 ? 1 : -1
      const len = sign * (5 + u * (r() * 0.46 + 0.51) * 112)
      const dy = 3 + r() * 9 + u * 9
      branch(128, y, 128 + len, y + dy, 2, '#888')
      for (let k = 0; k < 46; k++) {
        const l = r(),
          a = y + l * dy,
          xx = 128 + l * len
        branch(
          xx,
          a,
          xx + sign * (r() * 9 + 2),
          a + (r() - 0.48) * 16,
          1 + r() * 2.3,
          'hsl(0 0% ' + (45 + r() * 55) + '%)',
        )
      }
    }
  } else if (kind === 'leaf') {
    for (let i = 0; i < 22; i++) {
      const a = tau * r(),
        rad = 42 + r() * 67,
        x = 128 + Math.sin(a) * rad,
        y = 128 + Math.cos(a) * rad
      branch(128, 128, x, y, 1.3, '#847462')
      for (let k = 0; k < 16; k++) {
        const t = 0.22 + 0.8 * r(),
          u = 128 + (x - 128) * t + (r() - 0.5) * 38,
          v = 128 + (y - 128) * t + (r() - 0.5) * 35
        c.fillStyle = 'hsl(0 0% ' + (30 + r() * 46 + 22 * t) + '%)'
        c.beginPath()
        c.ellipse(u, v, 3 + r() * 4, 5 + r() * 9, r() * pi, 0, tau)
        c.fill()
      }
    }
  } else {
    for (let i = 0; i < 90; i++) {
      const x = 45 + r() * 166,
        xx = x + 115 * (r() - 0.5),
        y = 8 + r() * 165
      const shade = c.createLinearGradient(0, 256, 0, y)
      shade.addColorStop(0, '#323232')
      shade.addColorStop(1, 'hsl(0 0% ' + (67 + 33 * r()) + '%)')
      c.fillStyle = shade
      c.beginPath()
      c.moveTo(x - 2, 256)
      c.quadraticCurveTo(x, 168, xx, y)
      c.quadraticCurveTo(x + 6, 168, x + 2, 256)
      c.fill()
    }
  }
  const map = new T.CanvasTexture(cn)
  map.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshLambertMaterial({
    map,
    side: T.DoubleSide,
    vertexColors: true,
    alphaTest: 0.38,
  })
  mat.shadowSide = T.DoubleSide
  mat.userData.card = true
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.tWind = wind
    shader.vertexShader =
      'uniform float tWind;\n' +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          `#include <beginnormal_vertex>
 objectNormal=normalize(vec3(objectNormal.x*.42,1.,objectNormal.z*.42));`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
 transformed.x += uv.y * (.045+.021*clamp(position.y,0.,4.))*sin(position.x*1.9+position.z+tWind*1.67);
 transformed.z += uv.y * .039*cos(position.z*1.5+position.x*.51+tWind*2.2);`,
        )
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `#include <normal_fragment_begin>
 normal*=faceDirection;`,
    )
  }
  return mat
}
const leaves = foliage('leaf'),
  fir = foliage('fir'),
  grass = foliage('grass')

// Low-cost cards keep their alpha cutout, fog, wind and cast shadows.
// Evaluate the fixed valley sun and sky once per vertex instead of
// sampling the shadow map for every overlapping leaf fragment.
function sunlitCards(source) {
  const mat = new T.MeshBasicMaterial({
    map: source.map,
    vertexColors: true,
    side: T.DoubleSide,
    alphaTest: source.alphaTest,
  })
  mat.userData.card = true
  mat.onBeforeCompile = (shader) => {
    source.onBeforeCompile(shader)
    shader.vertexShader = shader.vertexShader.replace(
      '#include <color_vertex>',
      `#include <color_vertex>
      vec3 leafNormal = normalize(vec3(normal.x*.42,1.,normal.z*.42));
      float diffuseSun = max(0.,dot(leafNormal,normalize(vec3(10.,10.6,-7.))));
      vColor.rgb *= vec3(.218,.312,.398) + vec3(1.19,.88,.57)*diffuseSun;`,
    )
  }
  return mat
}

export function cardLevels(groups) {
  const light = new Map([
    [leaves, sunlitCards(leaves)],
    [fir, sunlitCards(fir)],
  ])
  const cards = []
  for (const group of groups)
    for (const mesh of group.children) {
      if (!light.has(mesh.material)) continue
      cards.push([mesh, mesh.material, light.get(mesh.material)])
      mesh.renderOrder = 2
    }
  return (low) => {
    for (const [mesh, full, fast] of cards) mesh.material = low ? fast : full
  }
}
export function grove(scene, back, plants, trail) {
  const distant = new Batch(scene)
  for (let i = 0; i < 310; i++) {
    const x = r() * 56 - 28,
      z = r() * 53 - 28,
      y = ground(x, z)
    if ((Math.abs(x) < 21 && z > -13 && z < 19) || (Math.abs(x) < 3 && z < 0))
      continue
    const h = 2.6 + r() * 6.5
    for (let j = 0; j < 2; j++)
      distant.cyl(
        j ? 0x40624b : 0x294636,
        x,
        y + h * (0.34 + j * 0.32),
        z,
        h * (0.28 - j * 0.09),
        h * 0.68,
        0,
        5,
      )
    for (let j = 0; j < 3; j++)
      back.add(
        quad,
        tint(0x33503d, 0.84 + r() * 1.08),
        x,
        y + h * 0.47,
        z,
        h * 0.67,
        h,
        1,
        0,
        (j * pi) / 3,
        0,
        fir,
      )
  }
  const silhouette = distant.finish(false)
  silhouette.visible = false
  scene.userData.forest = silhouette
  function limb(b, a, tip, width, sides = 8) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...tip),
      direction = B.clone().sub(A)
    const mid = A.lerp(B, 0.5)
    b.cyl(
      0x775039,
      mid.x,
      mid.y,
      mid.z,
      width,
      direction.length() * 1.06,
      0.55,
      sides,
      new T.Quaternion().setFromUnitVectors(up, direction.normalize()),
      0,
      0,
      bark,
    )
  }
  for (const [x, z, h, red] of [
    [-3.72, -9, 1.18, 1],
    [4.45, -10.7, 0.96, 0],
    [-8, 2.92, 1.25, 1],
    [9, 1.7, 1.32, 1],
    [10.3, 8, 1, 0],
    [-10, -9, 1.2, 0],
    [-7, 10, 1.4, 0],
    [4, 14, 1, 1],
    [-9, 7, 0.86, 0],
    [10, -4, 0.76, 1],
  ]) {
    const b = new Batch(scene),
      simple = new Batch(scene),
      y = ground(x, z) - 0.12,
      base = [x, y, z],
      joint = [x + 0.18 * h, y + 2.25 * h, z - 0.16 * h]
    trunk(x, z, 0.27 * h, 4.3 * h)
    // An opaque inner crown stops overdraw. Keep a fringe of moving leaves.
    limb(simple, base, joint, 0.34 * h, 5)
    limb(simple, joint, [x - 0.3, y + 5.28 * h, z + 0.25], 0.21 * h, 5)
    limb(b, base, joint, 0.34 * h)
    limb(b, joint, [x - 0.3, y + 5.28 * h, z + 0.25], 0.21 * h)
    for (let i = 0; i < 7; i++)
      limb(
        b,
        [x, y + 0.48, z],
        [x + Math.cos(i) * 0.84, y, z + Math.sin(i) * 0.84],
        0.17 * h,
      )
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4 + 0.4,
        u = (1 - i / 19) * (1.5 + 0.89 * r()) * h,
        dy = (3.23 + i * 0.174 + r() * 0.75) * h
      const fork = [
        x + 0.59 * u * Math.sin(a),
        y + dy * 0.77,
        z + 0.59 * u * Math.cos(a),
      ]
      limb(simple, joint, fork, 0.105 * h, 3)
      limb(b, [joint[0], joint[1] + 0.065 * i, joint[2]], fork, 0.116 * h)
      for (let k = 0; k < 3; k++) {
        const ang = a + (k - 1) * 0.48
        const center = [
          x + u * Math.sin(ang),
          y + dy + r() * 0.81,
          z + u * Math.cos(ang),
        ]
        if (k === 1) limb(simple, fork, center, 0.068 * h, 3)
        const shade = red
          ? i % 3
            ? 0xe78f24
            : 0xe8ae34
          : i % 3
            ? 0x6c8738
            : 0x94ab46
        simple.ball(shade, ...center, h * 0.83, h * 0.72, h * 0.8, 0, ang, a)
        simple.add(
          quad,
          shade,
          ...center,
          h * 2.92,
          h * 2.7,
          1,
          0.5,
          ang,
          a,
          leaves,
        )
        limb(b, fork, center, 0.058 * h)
        for (let n = 0; n < 8; n++) {
          const radius = (0.8 + r() * 0.97) * h,
            ox = (r() - 0.5) * h * 1.6,
            oy = (r() - 0.5) * h * 1.51,
            oz = (r() - 0.5) * h * 1.6
          const color = red
            ? r() < 0.6
              ? 0xe9861e
              : 0xe9b137
            : r() < 0.5
              ? 0x97ab42
              : 0x547132
          b.add(
            quad,
            tint(color, 0.61 + oy * 0.34 + r() * 0.93),
            center[0] + ox,
            center[1] + oy,
            center[2] + oz,
            radius,
            radius,
            1,
            r() * 2 - 0.3,
            r() * pi,
            r() * pi,
            leaves,
          )
        }
      }
    }
    const proxy = simple.finish()
    proxy.visible = false
    scene.userData.crowns.push({ obj: b.finish(), proxy, x, z, r: 3.68 * h })
  }
  for (let i = 0; i < 4400; i++) {
    const x = r() * 26 - 13,
      z = r() * 25 - 13,
      y = ground(x, z)
    if (
      y < -0.21 ||
      (Math.abs(x - 2) < 1.63 && Math.abs(z - 1.32) < 1.48) ||
      trail(x, z) < 0.88 + r() * 0.69
    )
      continue
    const h = 0.125 + r() ** 2 * 0.34
    const c = tint(r() < 0.25 ? 0xb0a34c : 0x899342, 0.67 + 0.61 * r())
    for (let n = 0; n < 9; n++) {
      const X = x + (r() - 0.5) * 0.44,
        Z = z + (r() - 0.5) * 0.44,
        H = h * (0.51 + r() * 0.66)
      plants.blade(
        tint(c, 0.72 + r() * 0.53),
        X,
        ground(X, Z) + H * 0.39,
        Z,
        0.018 + r() * 0.018,
        H,
        0.12 * r(),
        r() * pi,
        (r() - 0.5) * 1.2,
      )
    }
  }
  return (t) => (wind.value = t)
}
