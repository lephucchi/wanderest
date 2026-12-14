import { staticVisibility } from './visibility.js'
import { sparseIndex, groundIndex } from './scenery.js'
import { valley } from './valley.js'
import { stonework, oldWall, roofTiles } from './surfaces.js'
import { river } from './river.js'
import { grove, cardLevels } from './grove.js'
import { wood, chalk, landMaterial, mud, skylight } from './surfaces.js'
import * as T from 'three'
import {
  Batch,
  pi,
  tau,
  rand,
  range,
  pick,
  tint,
  glow,
  steel,
  soft,
  group,
  shade,
} from './art.js'
import {
  terrainHeight as ground,
  wall,
  trunk,
  stream,
  clamp,
} from './physics.js'
const dark = 0x402923,
  oak = 0x785135,
  plank = 0xa17c51,
  plaster = 0xcebe9f,
  stone = 0x9a9284
export const field = [2.02, 1.32],
  villager = [-2.35, -1.5]
export function world(scene, renderer) {
  skylight(scene)
  scene.background = new T.Color(0xffe4b6)
  scene.fog = new T.FogExp2(0xd6dfdc, 0.021)
  const sun = new T.DirectionalLight(0xffdfb0, 3.74)
  sun.position.set(10, 10.6, -8)
  sun.target.position.set(0, 0, -1)
  scene.add(sun, sun.target, new T.HemisphereLight(0xc0d3f2, 0xe4cfaf, 1.25))
  sun.castShadow = true
  const ss = sun.shadow
  Object.assign(ss.camera, {
    left: -16,
    right: 16,
    top: 16,
    bottom: -16,
    near: 1,
    far: 50,
  })
  ss.camera.updateProjectionMatrix()
  ss.mapSize.set(1024, 1024)
  ss.radius = 1.53
  ss.bias = -0.00019
  ss.normalBias = 0.032
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true

  const terrain = new T.PlaneGeometry(62, 64, 124, 128)
  terrain.rotateX(-pi / 2)
  terrain.translate(0, 0, -7)
  const trail = (x, z) =>
    Math.min(
      Math.abs(x + 0.25 + Math.sin(z * 0.46) * 0.58),
      Math.abs(z + 0.48 * x + 2.65) + Math.max(0, x),
      Math.abs(z + 3.35) + Math.max(0, -x),
    )
  const colors = [],
    v = terrain.attributes.position
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      z = v.getZ(i),
      edge = Math.abs(x - stream(z))
    v.setY(i, ground(x, z))
    terrain.attributes.uv.setXY(i, x * 0.251, z * 0.251)
    let c = new T.Color(0x627035).lerp(
      new T.Color(0xa4a94c),
      0.5 +
        0.23 * Math.sin(x * 1.43 + z * 0.4) +
        0.22 * Math.cos(z * 1.42 - x * 0.6),
    )
    c.lerp(
      new T.Color(0xbb9468),
      clamp((1.48 + rand() * 0.36 - trail(x, z)) * 1.24, 0, 1),
    )
    c.lerp(new T.Color(0x886343), clamp((2.25 - edge) * 1.75, 0, 1))
    const home = Math.hypot((x + 5.9) * 0.81, z + 3.35)
    const plot = Math.hypot(
      Math.max(0, Math.abs(x - field[0]) - 1.55),
      Math.max(0, Math.abs(z - field[1]) - 1.38),
    )
    const occlusion = Math.min(
      clamp((home - 1.6) * 0.53, 0.38, 1),
      clamp(plot * 1.8 + 0.4, 0.4, 1),
      clamp(Math.hypot(x + 3.4, z - 0.3) * 0.85, 0.36, 1),
    )
    c.multiplyScalar(occlusion * range(0.82, 1.03))
    colors.push(...c.toArray())
  }
  terrain.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  terrain.computeVertexNormals()
  const land = new T.Mesh(terrain, landMaterial())
  land.receiveShadow = true
  scene.add(land)
  scene.userData.crowns = []
  const main = new Batch(scene),
    back = new Batch(scene),
    plants = new Batch(scene),
    details = new Batch(scene),
    gravel = new Batch(scene)
  scene.userData.renderWater = river(scene, renderer)
  for (let i = 0; i < 85; i++) {
    const z = range(-18, 14),
      x = stream(z) + (i % 2 ? 1 : -1) * range(1.18, 1.78)
    main.stone(
      x,
      -0.52,
      z,
      range(0.26, 0.94),
      range(0, tau),
      i % 5 === 0 && Math.abs(z) < 10,
    )
  }
  const windows = [],
    houses = [],
    roofs = []
  function house(x, z, yaw, s = 1) {
    const b = new Batch(scene, x, ground(x, z) - 0.16, z)
    const slate = new Batch(b.root)
    const petals = new Batch(b.root),
      clusters = new Batch(b.root)
    b.root.rotation.y = yaw
    b.root.scale.setScalar(s)
    if (z > -12) wall(x, z, 5.18 * s, 4.12 * s, 5.6 * s, yaw)
    b.box(stone, 0, 0.55, 0, 5.01, 1.08, 4.06, 0, 0, 0, stonework)
    b.box(0xe1d3ba, 0, 1.95, 0, 4.86, 2.54, 3.88, 0, 0, 0, oldWall)
    for (const sign of [-1, 1]) {
      for (const h of [0.93, 2.98])
        b.box(dark, 0, h, sign * 1.99, 5.15, 0.18, 0.17)
      for (const u of [-2.38, -0.88, 0.88, 2.38])
        b.box(oak, u, 1.93, sign * 1.98, 0.17, 2.22, 0.18)
      b.box(dark, sign * 2.43, 2, 0, 0.16, 0.18, 4.13)
      b.box(dark, sign * 2.43, 1.12, 0, 0.16, 0.16, 4.13)
      for (const u of [-1, 0, 1])
        b.box(oak, sign * 2.43, 1.93, u, 0.15, 2, 0.13)
      for (let j = 0; j < 18; j++)
        b.box(
          plaster,
          0,
          3.11 + j * 0.143,
          sign * 1.91,
          4.9 - j * 0.269,
          0.16,
          0.13,
        )
      for (const u of [-1.18, 0, 1.18])
        b.box(
          dark,
          u,
          3.07 + (2.54 - Math.abs(u)) * 0.5,
          sign * 2,
          0.14,
          2.55 - Math.abs(u),
          0.14,
        )
      b.beam(oak, [0, 3.1, sign * 2], [sign * 1.23, 4.26, sign * 2], 0.14)
      const tilt = Math.atan2(2.84, 2.81)
      slate.box(
        0x53535a,
        sign * 1.44,
        4.41,
        0,
        4.24,
        0.15,
        5.16,
        0,
        0,
        -sign * tilt,
        roofTiles,
      )
      b.box(dark, sign * 1.4, 4.26, 0, 4.13, 0.2, 5.12, 0, 0, -sign * tilt)
      for (let j = 0; j < 12; j++)
        for (let i = 0; i < 13; i++) {
          const u = (j + 0.48) * 0.24
          b.box(
            pick([0x525256, 0x515255, 0x5a5955, 0x645f58]),
            sign * u,
            5.85 - u,
            (i - 6) * 0.39 + 0.04 * (j % 2),
            0.46,
            0.13,
            0.38,
            0,
            0,
            -sign * 0.69,
            roofTiles,
          )
        }
      b.beam(oak, [0, 5.87, 2.59], [sign * 3, 2.86, 2.59], 0.185)
      const u = sign * 1.61
      b.box(dark, u, 1.99, 2.04, 1.07, 1.32, 0.11)
      b.box(0xb6844e, u, 2, 2.115, 0.85, 1.04, 0.05, 0, 0, 0, glow)
      for (const a of [-0.18, 0.18])
        b.box(oak, u + a, 2, 2.18, 0.048, 1.12, 0.05)
      b.box(oak, u, 2, 2.18, 1, 0.062, 0.04)
      b.box(oak, u, 1.31, 2.24, 1.32, 0.24, 0.43)
      for (let i = 0; i < 13; i++) {
        const hue = pick([0xb34144, 0xb9af80, 0xa94e49, 0xffba57]),
          x = u + range(-0.55, 0.55),
          y = range(1.51, 1.7)
        b.beam(0x41502a, [x, 1.42, 2.28], [x, y, 2.27], 0.008)
        clusters.ball(hue, x, y, 2.28, 0.044, 0.044, 0.026)
        clusters.ball(0x547132, x, 1.47, 2.29, 0.065, 0.106, 0.072)
        for (let j = 0; j < 5; j++) {
          const a = (tau * j) / 5
          petals.ball(
            hue,
            x + 0.023 * Math.sin(a),
            y + 0.023 * Math.cos(a),
            2.28,
            0.024,
            0.024,
            0.022,
          )
          petals.ball(
            j % 2 ? 0x46592b : 0x677131,
            x + Math.cos(a) * 0.062,
            1.47 + 0.033 * Math.sin(i * j),
            2.29 + 0.091 * Math.sin(a),
            0.033,
            0.115,
            0.038,
            0,
            0.53,
            a,
            0.69 * Math.sin(j * 13 + i),
          )
        }
      }
    }
    // Braced timber frame, a small glazed attic window and forged door straps.
    for (const k of [-1, 1]) {
      b.beam(dark, [k * 0.89, 3.12, 2.08], [k * 1.86, 3.9, 2.08], 0.134)
      b.beam(oak, [k * 0.87, 2.31, 2.085], [k * 1.49, 2.94, 2.085], 0.108)
    }
    b.cyl(dark, 0, 4.11, 2.05, 0.484, 0.14, 1, 12, pi / 2)
    b.cyl(0xffc064, 0, 4.11, 2.14, 0.379, 0.061, 1, 12, pi / 2, 0, 0, glow)
    b.box(oak, 0, 4.11, 2.19, 0.074, 0.82, 0.06)
    b.box(oak, 0, 4.11, 2.19, 0.82, 0.074, 0.06)
    b.box(dark, 0, 1.35, 2.06, 1.44, 2.26, 0.24)
    for (let i = -3; i <= 3; i++)
      b.box(
        tint(oak, range(0.84, 1.21)),
        i * 0.168,
        1.3,
        2.22,
        0.159,
        2.09,
        0.08,
      )
    for (const h of [0.52, 1.84]) b.box(dark, 0, h, 2.28, 1.18, 0.113, 0.08)
    b.ball(0xfaca6d, 0.38, 1.2, 2.37, 0.087)
    for (const h of [0.52, 1.84])
      for (const u of [-0.46, -0.27, 0.27, 0.46])
        b.ball(0xb49358, u, h, 2.331, 0.029)
    b.box(dark, -0.884, 2.49, 2.3, 0.072, 0.09, 0.56)
    b.box(dark, -0.884, 2.33, 2.54, 0.058, 0.31, 0.054)
    if (s >= 0.8) {
      const lamp = new T.Sprite(
        new T.SpriteMaterial({
          map: soft,
          color: 0xffad44,
          opacity: 0.39,
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      )
      lamp.position.set(-0.884, 2.06, 2.71)
      lamp.scale.setScalar(1.13)
      b.root.add(lamp)
    }
    b.box(0xffd475, -0.884, 2.062, 2.53, 0.197, 0.31, 0.21, 0, 0, 0, glow)
    for (const h of [1.88, 2.24])
      b.box(dark, -0.884, h, 2.53, 0.27, 0.074, 0.27)
    for (const k of [-1, 1])
      b.box(oak, -0.884 + k * 0.104, 2.061, 2.646, 0.025, 0.32, 0.026)
    b.box(stone, 0, 0.17, 2.36, 1.64, 0.22, 0.66)
    b.box(oak, 0, 5.92, 0, 0.24, 0.24, 5.42)
    b.box(stone, -1.58, 5.11, -0.58, 0.68, 2.85, 0.63, 0, 0, 0, oldWall)
    b.box(dark, -1.58, 6.56, -0.58, 0.85, 0.21, 0.82)
    windows.push({ x, z, fine: petals.finish(), coarse: clusters.finish() })
    const house = b.finish()
    const proxy = slate.finish().children[0]
    proxy.visible = false
    roofs.push([
      house.children.find((mesh) => mesh.material === roofTiles),
      proxy,
    ])
    houses.push(house, slate.root)
  }
  house(-5.9, -3.35, 0.44)
  house(10, -9, -0.4, 0.83)
  house(-9, -14, 0.56, 0.79)
  house(9.8, -17, -0.58, 0.73)
  // Mill on the far bank, with an exposed rotating wheel.
  const wz = -6.2,
    wx = stream(wz)
  const rotor = new Batch(scene, wx, 0.96, wz)
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16,
      x = Math.cos(a),
      y = Math.sin(a)
    rotor.box(plank, x * 1.52, y * 1.52, 0, 0.18, 0.28, 1.08, 0, 0, a)
    for (const s of [-1, 1]) {
      rotor.box(oak, x * 1.35, y * 1.35, s * 0.43, 0.2, 0.57, 0.14, 0, 0, a)
      if (!(i % 2))
        rotor.box(dark, x * 0.69, y * 0.69, s * 0.43, 1.39, 0.13, 0.15, 0, 0, a)
    }
  }
  rotor.cyl(oak, 0, 0, 0, 0.28, 1.52, 1, 12, pi / 2)
  rotor.cyl(0xc48641, 0, 0, 0.78, 0.18, 0.08, 1, 12, pi / 2)
  const wheel = rotor.finish(false)
  for (const k of [-1, 1])
    main.box(oak, wx + k * 1.85, 0.4, wz, 0.28, 1.62, 0.32)
  main.box(dark, wx, 0.94, wz - 0.73, 4, 0.3, 0.34)
  wall(wx, wz, 3.78, 0.78, 2.64)
  for (let i = 0; i < 11; i++)
    main.box(
      tint(plank, range(0.72, 1)),
      6.11 + (i - 5) * 0.39,
      0.16,
      -3.33,
      0.37,
      0.19,
      1.78,
    )
  for (const k of [-1, 1]) {
    wall(6.11, -3.33 + k * 0.9, 4.23, 0.16, 1.8)
    main.box(
      plank,
      6.11 + 2.46 * k,
      0.049,
      -3.33,
      0.78,
      0.15,
      1.78,
      0,
      0,
      -k * 0.31,
    )
    for (const x of [4.13, 6.11, 8.08])
      main.box(dark, x, 0.51, -3.33 + k * 0.9, 0.15, 1.13, 0.15)
    main.box(oak, 6.11, 0.94, -3.33 + k * 0.9, 4.28, 0.11, 0.1)
  }
  const paintValley = valley(scene, back)
  const animateTrees = grove(scene, back, plants, trail)
  function fence(x, z, count, dx, dz) {
    for (let i = 0; i <= count; i++) {
      const X = x + i * dx,
        Z = z + i * dz,
        y = ground(X, Z)
      main.box(
        oak,
        X,
        y + 0.5,
        Z,
        0.16,
        1.1,
        0.17,
        0,
        range(-0.09, 0.09),
        range(-0.09, 0.09),
      )
      main.cyl(plank, X, y + 1.11, Z, 0.13, 0.14, 0, 4, 0, 0.79)
      if (i < count)
        for (const h of [0.37, 0.81])
          main.beam(
            plank,
            [X, y + h, Z],
            [X + dx, ground(X + dx, Z + dz) + h, Z + dz],
            0.105,
            0.13,
          )
    }
    wall(
      x + dx * count * 0.5,
      z + dz * count * 0.5,
      Math.abs(dx) * count + 0.14,
      Math.abs(dz) * count + 0.14,
      1.45,
    )
  }
  fence(-9.5, 1.35, 4, 1.45, 0)
  fence(-3.7, 1.35, 3, 0, 1.51)
  fence(-9.5, 6, 4, 1.45, 0)
  fence(1.13, -6.8, 2, 1.33, 0)
  fence(1.2, 6.75, 3, 1.41, 0)
  // Wheat and wildflowers.
  for (let i = 0; i < 820; i++) {
    const x = range(-9.2, -3.85),
      z = range(1.46, 5.9),
      y = ground(x, z),
      h = range(0.62, 1.04)
    plants.blade(0xb99344, x, y + h * 0.5, z, 0.035, h, 0, x * z, 0)
    plants.ball(
      pick([0xc49b50, 0xd5a752, 0xe7c67d]),
      x,
      y + h,
      z,
      0.032,
      0.16,
      0.033,
      0,
      0.16,
      0,
      0.19,
    )
  }
  for (let i = 0; i < 4700; i++) {
    const x = range(-13, 13),
      z = range(-13, 12),
      y = ground(x, z)
    if (
      y < -0.24 ||
      (Math.abs(x - field[0]) < 1.84 && Math.abs(z - field[1]) < 1.6)
    )
      continue
    if (trail(x, z) < range(0.85, 1.64)) {
      if (i % 6 === 0)
        gravel.ball(
          pick([0xa07a53, 0xe6bc84, 0xa99776]),
          x,
          y,
          z,
          range(0.04, 0.16),
          0.036,
          range(0.04, 0.11),
        )
      continue
    }
    const h = range(0.08, 0.29),
      c = pick([0x636c2f, 0xb4b64c, 0x5b7125, 0x868f36])
    for (let j = -1; j <= 1; j++)
      plants.blade(
        c,
        x + j * 0.064,
        y + h * 0.35,
        z,
        0.026,
        h,
        j * 0.32,
        x * z,
        -j * 0.42,
      )
    if (i % 12 === 0) {
      const color = pick([0xfffaf1, 0xffc934, 0xad6cc2, 0xed673b])
      for (let k = 0; k < 3; k++)
        plants.ball(
          color,
          x + range(-0.1, 0.1),
          y + h + rand() * 0.08,
          z + range(-0.13, 0.13),
          0.042,
          0.027,
          0.042,
        )
    }
  }
  function barrel(x, z) {
    const y = ground(x, z)
    trunk(x, z, 0.39, 1.05)
    main.cyl(oak, x, y + 0.48, z, 0.35, 0.97, 1, 12)
    for (const h of [0.14, 0.76, 0.95])
      main.cyl(0x42424a, x, y + h, z, 0.368, 0.076, 1, 12)
    main.cyl(plank, x, y + 0.98, z, 0.32, 0.02)
    for (let i = 0; i < 12; i++)
      main.box(
        plank,
        x + 0.35 * Math.cos((i * pi) / 6),
        y + 0.44,
        z + 0.35 * Math.sin((i * pi) / 6),
        0.012,
        0.86,
        0.024,
      )
  }
  barrel(-3.31, 0.39)
  barrel(-3.95, 0.21)
  barrel(3.02, -5.82)
  const squash = new Batch(scene),
    smallSquash = new Batch(scene)
  for (let j = 0; j < 7; j++) {
    const x = -3.4 + rand() * 0.95,
      z = 1.6 + j * 0.31
    const size = range(0.17, 0.34)
    pumpkin(squash, x, ground(x, z) + 0.22, z, size)
    pumpkin(smallSquash, x, ground(x, z) + 0.22, z, size, true)
    trunk(x, z, 0.21, 0.46)
  }
  const fruit = squash.finish(),
    simpleFruit = smallSquash.finish()
  const [x, z] = field
  details.box(0x633b29, x, 0.055, z, 3.04, 0.21, 2.6)
  for (let i = 0; i < 6; i++)
    details.ball(
      tint(0x71432b, range(0.77, 1.06)),
      x - 1.25 + i * 0.5,
      0.13,
      z,
      0.31,
      0.129,
      1.37,
      2,
      0,
      0,
      0,
      mud,
    )
  const clods = new Batch(scene)
  for (let i = 0; i < 170; i++)
    clods.ball(
      pick([0xba7950, 0x633821, 0x49261b]),
      x + range(-1.43, 1.43),
      0.241,
      z + range(-1.17, 1.17),
      0.031,
      0.015,
      0.029,
    )
  for (const k of [-1, 1]) {
    details.box(plank, x + 1.55 * k, 0.18, z, 0.11, 0.32, 2.81)
    details.box(oak, x, 0.17, z + k * 1.33, 3.1, 0.32, 0.117)
    for (const j of [-1, 1])
      details.box(oak, x + 1.55 * k, 0.21, z + 1.33 * j, 0.19, 0.49, 0.19)
  }
  wall(x, z, 3.14, 2.76, 2.6)
  const rails = []
  for (let i = 0; i < 4; i++) {
    const rail = new Batch(scene, x, 0.24, z)
    const dir = i < 2 ? 1 : 0,
      s = i % 2 ? 1 : -1
    const pt = (d) => (dir ? [d, 1.33 * s] : [1.55 * s, d])
    const len = dir ? 1.55 : 1.33
    for (let j = -2; j <= 2; j++) {
      const [X, Z] = pt(len * j * 0.5)
      rail.box(oak, X, 0.32, Z, 0.095, 0.72, 0.095)
      rail.cyl(plank, X, 0.714, Z, 0.075, 0.096, 0.12, 4, 0, 0.78)
      for (const h of [0.21, 0.51])
        rail.ball(
          0x38332c,
          X + 0.058 * (1 - dir) * s,
          h,
          Z + 0.058 * dir * s,
          0.019,
        )
    }
    for (const h of [0.21, 0.51])
      rail.box(
        plank,
        0 + (1 - dir) * 1.55 * s,
        h,
        dir * 1.33 * s,
        dir ? 3.19 : 0.066,
        0.092,
        dir ? 0.066 : 2.76,
      )
    rails.push(rail.finish())
  }
  const gearBatch = new Batch(scene, 9.46, 0.41, -1.75)
  gearBatch.cyl(0xbf8c39, 0, 0, 0, 0.25, 0.1, 1, 24, pi / 2, 0, 0, steel)
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6
    gearBatch.box(
      0xb98a47,
      0.265 * Math.sin(a),
      0.265 * Math.cos(a),
      0,
      0.082,
      0.115,
      0.096,
      0,
      0,
      -a,
      steel,
    )
  }
  const gear = gearBatch.finish()
  const dummy = new Batch(scene, -1.34, 0, -5.44)
  dummy.cyl(oak, 0, 0.77, 0, 0.086, 1.65)
  dummy.box(oak, 0, 1.27, 0, 1.2, 0.11, 0.11)
  dummy.cyl(0xab8349, 0, 1.05, 0, 0.26, 0.78, 0.8, 16)
  dummy.ball(0xb68d52, 0, 1.59, 0, 0.158, 0.19, 0.158, 2)
  for (const h of [0.75, 0.84, 1.34])
    dummy.cyl(dark, 0, h, 0, 0.264, 0.035, 0.99, 16)
  const target = dummy.finish()
  trunk(-1.34, -5.44, 0.36, 1.83)
  const crops = []
  for (const u of [-0.97, 0.03, 1])
    for (const j of [-0.57, 0.59]) {
      const b = new Batch(scene, x + u, 0.265, z + j)
      const radius = range(0.221, 0.323)
      for (let i = 0; i < 10; i++)
        vine(b, (i * tau) / 10 + range(-0.17, 0.17), i % 2 === 0)
      pumpkin(b, 0, radius * 0.78 + 0.036, 0, radius)
      const shadow = shade(b.root, radius * 3.3, radius * 3.1, 0.87)
      shadow.position.y = 0.011
      crops.push(b.finish(true))
    }
  // A thin, fading plume above the roof.
  const smoke = new T.BufferGeometry(),
    smokePos = new T.BufferAttribute(new Float32Array(3 * 28), 3)
  smoke.setAttribute('position', smokePos)
  const plume = new T.Points(
    smoke,
    new T.PointsMaterial({
      color: 0xd4c7af,
      map: soft,
      depthWrite: false,
      opacity: 0.096,
      transparent: true,
      size: 1.42,
    }),
  )
  plume.frustumCulled = false
  scene.add(plume)
  // Wind-borne pollen, smoke and water motion.
  const dots = new Float32Array(360)
  for (let i = 0; i < dots.length; i++)
    dots[i] = i % 3 === 1 ? range(0, 4.3) : range(-11, 11)
  const particles = new T.BufferGeometry()
  particles.setAttribute('position', new T.BufferAttribute(dots, 3))
  const motes = new T.Points(
    particles,
    new T.PointsMaterial({
      color: 0xffffb4,
      size: 0.075,
      transparent: true,
      map: soft,
      opacity: 0.9,
      depthWrite: false,
    }),
  )
  scene.add(motes)
  for (const [x, z, s, a] of [
    [1.73, -2.21, 1.3, 0.7],
    [-2.65, 5.12, 1.62, 2.2],
    [4.38, 4.66, 1.58, 4.1],
    [-2.65, -7.91, 1.2, 1],
    [9.55, -0.31, 1.9, 0.31],
  ]) {
    main.stump(x, ground(x, z) - 0.014, z, s, a)
    trunk(x, z, s * 0.235, s * 0.39)
  }
  const specks = clods.finish(false)
  const buildings = main.finish()
  const props = details.finish()
  const stones = gravel.finish(false)
  const backdrop = back.finish(false)
  const grass = plants.finish(false)
  const staticBatches = (scene.userData.staticBatches = [
    terrain,
    scene.userData.waterGeometry,
    ...[buildings, props, backdrop, grass, stones].flatMap((group) =>
      group.children.map((mesh) => mesh.geometry),
    ),
  ])
  scene.userData.cullStatic = staticVisibility(staticBatches)
  scene.userData.windowDetail = (camera, full) => {
    for (const { x, z, fine, coarse } of windows) {
      const radius =
        ((fine.visible ? 6 : 5) *
          (simpleFruit.visible ? 0.59 : 1) *
          camera.zoom) /
        Math.tan((camera.fov * Math.PI) / 360)
      fine.visible =
        full ||
        (camera.position.x - x) ** 2 + (camera.position.z - z) ** 2 <
          radius * radius
      coarse.visible = !fine.visible
    }
  }
  // Swap index buffers only on a quality change. Keep all vertices and UVs.
  const levels = [
    (low) => {
      fruit.visible = !low
      simpleFruit.visible = low
      specks.visible = !low
    },
  ]
  const detailedSoil = land.material
  const walkingSoil = landMaterial()
  walkingSoil.normalMap = null
  levels.push((low) => {
    land.material = low ? walkingSoil : detailedSoil
  })
  levels.push(
    cardLevels([
      backdrop,
      ...scene.userData.crowns.flatMap(({ obj, proxy }) => [obj, proxy]),
    ]),
  )
  const fine = terrain.index
  const coarse = new T.Uint16BufferAttribute(groundIndex(124, 128), 1)
  levels.push((low) => terrain.setIndex(low ? coarse : fine))
  function thin(mesh, unit, stride) {
    const full = mesh.geometry.index
    const light = new T.BufferAttribute(
      new full.array.constructor(sparseIndex(full.array, unit, stride)),
      1,
    )
    const sparse =
      unit === 6
        ? light
        : new T.BufferAttribute(
            new full.array.constructor(
              sparseIndex(full.array, unit, stride * 2),
            ),
            1,
          )
    levels.push((low, compact) =>
      mesh.geometry.setIndex(compact ? sparse : low ? light : full),
    )
  }
  for (const { obj } of scene.userData.crowns)
    for (const mesh of obj.children)
      if (mesh.material.userData.card) thin(mesh, 6, 2)
  for (const mesh of grass.children)
    if (!mesh.material.userData.card) {
      const blade = mesh.material.side === T.DoubleSide
      thin(mesh, blade ? 3 : 60, blade ? 4 : 2)
    }
  const water = scene.userData.waterGeometry
  const fineWater = water.index
  const lightWater = []
  // The river bends only along z. Preserve every riverbank sample.
  for (let z = 0; z < 235; z++)
    for (let x = 0; x < 16; x += 4) {
      const i = z * 17 + x
      lightWater.push(i, i + 17, i + 4, i + 17, i + 21, i + 4)
    }
  const ribbon = new T.Uint16BufferAttribute(lightWater, 1)
  // Static village surfaces share a fixed sun. Keep textures but evaluate
  // lighting at vertices on constrained devices. Soil keeps contact shadows.
  const cheap = new Map()
  for (const group of [
    ...houses,
    buildings,
    props,
    backdrop,
    scene.userData.forest,
    ...scene.userData.crowns.map(({ proxy }) => proxy),
  ]) {
    for (const mesh of group.children) {
      const m = mesh.material
      if (!m?.isMeshLambertMaterial || m.userData.card || !m.vertexColors)
        continue
      if (!cheap.has(m)) {
        const lit = new T.MeshBasicMaterial({
          color: m.color,
          vertexColors: true,
          map: m.map,
          side: m.side,
        })
        lit.onBeforeCompile = (shader) => {
          shader.vertexShader = shader.vertexShader.replace(
            '#include <color_vertex>',
            `#include <color_vertex>
            float sunlit = max(0.,dot(normalize(mat3(modelMatrix)*normal),normalize(vec3(10.,10.6,-7.))));
            vColor.rgb *= vec3(.24,.265,.31) + sunlit*vec3(1.19,.88,.55);`,
          )
        }
        cheap.set(m, lit)
      }
      levels.push(
        (low, compact) => (mesh.material = compact ? cheap.get(m) : m),
      )
    }
  }
  const treeCards = backdrop.children.filter(
    (mesh) => mesh.material.userData.card,
  )
  scene.userData.setDetail = (low, compact) => {
    for (const [tiles, proxy] of roofs) {
      tiles.visible = !compact
      proxy.visible = !!compact
    }
    for (const mesh of treeCards) mesh.visible = !compact
    scene.userData.forest.visible = !!compact
    for (const { obj, proxy } of scene.userData.crowns) {
      proxy.visible = !!compact
      obj.visible = !compact
    }
    water.setIndex(low ? ribbon : fineWater)
    stones.visible = !low
    for (const set of levels) set(low, compact)
  }
  // Wind displacement is evaluated on the GPU for the batched grass and wheat.
  const wind = { value: 0 }
  for (const part of grass.children) {
    if (part.material.userData.card) continue
    part.renderOrder = 1
    part.material = part.material.clone()
    part.material.onBeforeCompile = (shader) => {
      shader.uniforms.windTime = wind
      shader.vertexShader =
        'uniform float windTime;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\ntransformed.x += 0.046 * max(0.,position.y) * sin(2.0*windTime+1.26*position.z+position.x);',
        )
    }
    // Blade brightness already varies from base to tip in the vertex colors.
    // Keep the same wind but skip per-pixel lighting on the smallest tier.
    const detailed = part.material
    const fieldColor = new T.MeshBasicMaterial({
      vertexColors: true,
      side: detailed.side,
      color: new T.Color(0.89, 0.78, 0.66),
    })
    fieldColor.onBeforeCompile = detailed.onBeforeCompile
    levels.push(
      (low, compact) => (part.material = compact ? fieldColor : detailed),
    )
  }
  return (t, growth, angle, f, flash) => {
    gear.visible = f.quest === 0
    gear.rotation.y = t * 1.6
    target.rotation.x = -flash * 0.44 * Math.sin(flash * 18)
    rails.forEach((rail, i) => {
      rail.visible = f.fence > 0
      rail.rotation.z = f.fence < 35 ? 0.065 * (i % 2 ? 1 : -1) : 0
    })
    wind.value = t
    wheel.rotation.z = angle
    animateTrees(t)
    for (let k = 0; k < 28; k++) {
      const age = (t * 0.21 + k / 28) % 1
      smokePos.setXYZ(
        k,
        -7.59 + age * 2 + age * 0.6 * Math.cos(k),
        6.38 + age * 3.3,
        -3.2 + age * Math.sin(k),
      )
    }
    smokePos.needsUpdate = true
    motes.position.set(
      Math.sin(t * 0.38),
      0.28 * Math.sin(t),
      Math.sin(t * 0.45),
    )
    crops.forEach((m, i) => {
      m.visible = growth > 0.008 && i < 6 - f.loss
      m.scale.setScalar(growth * (1 + 0.023 * Math.sin(t * 2 + i)))
      m.rotation.z = Math.sin(t * 2 + i) * 0.044
    })
    paintValley(scene.userData.cam, t)
  }
}
// Each folded leaf has a raised midrib, five lobes and branching veins.
function vine(b, a, low) {
  const pts = [0, 0, 0],
    ix = [],
    n = 40,
    s = range(0.79, 1.22),
    h = low ? 0.065 : 0.17
  const dir = Math.sin(a),
    zdir = Math.cos(a)
  const ox = 0.296 * dir,
    oz = 0.296 * zdir
  const start = [ox, h, oz]
  const color = pick([0x426124, 0x5f782f, 0x506929, 0x617b38])
  b.beam(0x617236, [0.09 * dir, 0.014, 0.09 * zdir], start, 0.011)
  for (let i = 0; i < n; i++) {
    const t = (i * tau) / n,
      r =
        s *
        (0.164 + 0.08 * Math.cos(t)) *
        (1 + 0.135 * Math.cos(t * 5) + 0.05 * Math.cos(t * 17))
    const x = r * Math.sin(t),
      z = r * Math.cos(t),
      y =
        0.031 * Math.sin(t * 5) -
        0.24 * Math.abs(x) -
        z * (low ? 0.05 : 0.37) +
        0.016
    const point = [x * zdir + z * dir, y, z * zdir - x * dir]
    pts.push(...point)
    ix.push(0, i + 1, 1 + ((i + 1) % n))
    if (i % 8 === 0)
      b.beam(
        0x899749,
        start,
        point.map((v, k) => start[k] + v * 0.86 + (k === 1 ? 0.003 : 0)),
        0.0045,
      )
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  g.setIndex(ix)
  g.computeVertexNormals()
  b.add(g, color, ox, h, oz, 1, 1, 1, 0, 0, 0, chalk)
  g.dispose()
}
function pumpkin(b, x, y, z, r, simple = false) {
  const g = new T.SphereGeometry(1, simple ? 20 : 48, simple ? 8 : 16),
    pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const X = pos.getX(i),
      Y = pos.getY(i),
      Z = pos.getZ(i)
    const ridge = Math.cos(10 * Math.atan2(Z, X))
    const width = 1 - 0.076 * Math.pow((ridge + 1) * 0.5, 2) + 0.06 * Y
    pos.setXYZ(i, X * width, Y * (0.85 - 0.19 * Y ** 12), Z * width)
  }
  g.computeVertexNormals()
  b.add(
    g,
    tint(0xed781d, 0.96 + 0.18 * Math.sin(r * 71)),
    x,
    y,
    z,
    r,
    r,
    r,
    0,
    r * 11,
    0,
    chalk,
  )
  g.dispose()
  b.cyl(0x62642f, x, y + 0.775 * r, z, r * 0.157, r * 0.28, 0.51, 9, 0.28)
  b.cyl(
    0x514226,
    x + 0.049 * r,
    y + 0.967 * r,
    z + 0.058 * r,
    r * 0.081,
    r * 0.222,
    0.79,
    8,
    0.14,
    0,
    -0.52,
  )
  for (let k = 0; k < 5; k++) {
    const a = (tau * k) / 5
    b.ball(
      0x67612a,
      x + 0.113 * r * Math.sin(a),
      y + 0.697 * r,
      z + 0.113 * r * Math.cos(a),
      0.049 * r,
      0.038 * r,
      0.149 * r,
      1,
      -0.32,
      a,
    )
  }
}
