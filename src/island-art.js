import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { surfaceY, island, pier, onLand } from './islet.js'

export function garden(scene) {
  let seed = 46291
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  const fixed = [],
    props = [],
    col = new T.Color(),
    dummy = new T.Object3D()
  const ground = new T.BufferGeometry()
  const points = [],
    colors = [],
    index = []
  for (let i = 0; i <= 24; i++)
    for (let j = 0; j < 64; j++) {
      const a = (j * Math.PI) / 32,
        r = i * 0.307
      const x = island.x + Math.sin(a) * r,
        z = island.z + Math.cos(a) * r
      const y = Math.max(0, (7.3 - r) * 0.27) * (1 + 0.09 * Math.sin(x * 2 + z))
      points.push(x, y, z)
      col
        .set(
          r > 6.3
            ? 0xd89968
            : Math.abs(x * 0.8 + (z + 3) * 0.6) < 1.06
              ? 0xc99b56
              : 0x67944b,
        )
        .multiplyScalar(0.72 + rand() * 0.48)
      colors.push(...col.toArray())
      const n = i * 64 + j,
        m = i * 64 + ((j + 1) % 64)
      if (i) index.push(n, m, m - 64, n, m - 64, n - 64)
    }
  ground.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  ground.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  ground.setIndex(index)
  ground.deleteAttribute('uv')
  ground.deleteAttribute('normal')
  ground.computeVertexNormals()
  fixed.push(ground.toNonIndexed())
  function piece(g, c, x, y, z, w, h, d, angle = 0) {
    if (g.index) g = g.toNonIndexed()
    g.deleteAttribute('uv')
    g.scale(w, h, d).rotateY(angle).translate(x, y, z)
    const rgb = []
    col.set(c)
    for (let i = 0; i < g.attributes.position.count; i++)
      rgb.push(...col.toArray())
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    fixed.push(g)
  }
  function plank(along, side, y, w, h, d, c) {
    piece(
      new T.BoxGeometry(),
      c,
      pier.x + 0.6 * along + 0.8 * side,
      y,
      pier.z - 0.8 * along + 0.6 * side,
      w,
      h,
      d,
      -Math.atan2(0.6, 0.8),
    )
  }
  for (let i = 0; i < 18; i++)
    plank(i * 0.3, 0, 0.48, 2.14, 0.14, 0.287, i % 2 ? 0xb76c39 : 0x945438)
  for (const side of [-1, 1])
    for (const a of [0, 2, 4]) {
      plank(a, side, 0.58, 0.16, 1.16, 0.16, 0x512b26)
      plank(a, side, 1.21, 0.21, 0.21, 0.21, 0xffbe57)
    }
  const grass = [],
    tints = []
  for (let i = 0; i < 1700; i++) {
    const a = rand() * 6.28,
      r = Math.sqrt(rand()) * 6.7,
      x = island.x + Math.sin(a) * r,
      z = island.z + Math.cos(a) * r
    if (Math.abs(0.8 * x + 0.6 * (z + 3)) < 0.96) continue
    const y = surfaceY(x, z) - 0.05,
      h = 0.15 + 0.29 * rand()
    grass.push(x - 0.06, y, z, x + 0.06, y, z, x + 0.09, y + h, z)
    col.set(i % 7 ? 0xb9d750 : 0xff9fc4)
    tints.push(0.05, 0.14, 0.07, 0.09, 0.18, 0.04, ...col.toArray())
  }
  const tufts = new T.BufferGeometry()
  tufts.setAttribute('position', new T.Float32BufferAttribute(grass, 3))
  tufts.setAttribute('color', new T.Float32BufferAttribute(tints, 3))
  tufts.computeVertexNormals()
  fixed.push(tufts)
  const mat = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    flatShading: true,
  })
  scene.add(new T.Mesh(mergeGeometries(fixed), mat))

  // Reuse one instance buffer for trees, geodes and the stone circle.
  const shapes = [
    new T.IcosahedronGeometry(1),
    new T.ConeGeometry(1, 1, 8),
    new T.BoxGeometry(),
    new T.OctahedronGeometry(1),
  ]
  const groups = shapes.map((geometry) => {
    const mesh = new T.InstancedMesh(
      geometry,
      new T.MeshLambertMaterial({ flatShading: true }),
      128,
    )
    mesh.count = 0
    mesh.frustumCulled = false
    scene.add(mesh)
    return mesh
  })
  function prop(x, z, parts) {
    const item = {
      x,
      z,
      y: surfaceY(x, z),
      parts: [],
      age: 10,
      kind: 0,
      tree: parts.length === 4,
    }
    for (const [type, y, w, h, d, c, angle = 0] of parts) {
      const mesh = groups[type],
        i = mesh.count++
      mesh.setColorAt(i, col.set(c))
      item.parts.push({ mesh, i, y, w, h, d, angle, c })
    }
    props.push(item)
  }
  for (const [x, z] of [
    [5.15, -12.6],
    [4, -15],
    [9, -20],
    [12, -13],
    [14, -16],
    [7, -19],
    [11, -10.6],
  ]) {
    const s = 0.68 + rand() * 0.5
    prop(x, z, [
      [2, 1.4 * s, 0.32, 3 * s, 0.32, 0x623b34],
      [1, 2 * s, 1.43 * s, 2.36 * s, 1.4 * s, 0x175152],
      [1, 3.12 * s, 1.19 * s, 2.64 * s, 1.13 * s, 0x347863],
      [1, 4.21 * s, 0.81 * s, 2.4 * s, 0.83 * s, 0x6fa65d],
    ])
  }
  for (let i = 0; i < 31; i++) {
    const a = i * 2.4,
      r = 3 + rand() * 3.5,
      x = island.x + Math.sin(a) * r,
      z = island.z + Math.cos(a) * r
    if (Math.abs(0.8 * x + 0.6 * (z + 3)) < 1) continue
    prop(x, z, [
      [0, 0.12, 0.35 + rand() * 0.52, 0.23 + rand() * 0.41, 0.48, 0x877688, a],
      [3, 0.48, 0.19, 0.52, 0.24, i % 2 ? 0x57ffe4 : 0xffbb64],
    ])
  }
  // Leave the stone circle open toward the pier.
  for (let i = 0; i < 7; i++) {
    const a = (i * Math.PI) / 4
    prop(10.2 + 2 * Math.sin(a), -16.6 + 2 * Math.cos(a), [
      [2, 0.72, 0.48, 1.5, 0.44, 0x7a6980, a],
      [3, 1.73, 0.24, 0.48, 0.24, 0x98faff],
    ])
  }
  prop(10.2, -16.6, [
    [0, 0.25, 0.88, 0.5, 0.88, 0x655774],
    [3, 1.56, 0.55, 1.1, 0.55, 0xe796ff],
  ])
  // A luminous orbit marks the bell even from the far side of the island.
  const glints = new T.BufferGeometry()
  const stars = []
  for (let i = 0; i < 96; i++) {
    const a = i * 2.4,
      r = 0.8 + rand() * 1.8
    stars.push(Math.sin(a) * r, rand() * 2.8, Math.cos(a) * r)
  }
  glints.setAttribute('position', new T.Float32BufferAttribute(stars, 3))
  const halo = new T.Points(
    glints,
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp(58./max(1.,-p.z),1.,19.);
    }`,
      fragmentShader: `void main(){
      float r=length(gl_PointCoord-.5);
      gl_FragColor=vec4(.82,.62,1.,1.-smoothstep(.04,.5,r));
    }`,
    }),
  )
  halo.position.set(10.2, 2.55, -16.6)
  scene.add(halo)
  const impactColors = [0xff6931, 0x7feaff, 0xd7baff, 0x74ffc2].map(
    (c) => new T.Color(c),
  )
  function paint(p) {
    const t = p.age
    const size =
      p.kind === 3
        ? 1
        : p.kind === 1 && t < 2
          ? 1
          : t < 0.42
            ? 1 - t / 0.42
            : Math.min(1, Math.max(0.0001, t - 5))
    for (const b of p.parts) {
      const sway =
        p.kind === 3 && t < 1.7 ? Math.sin(t * 9) * (1.7 - t) * 0.35 : 0
      dummy.rotation.set(
        sway,
        b.angle,
        sway * 0.74 + (p.kind === 0 && t < 0.42 ? t * 3 : 0),
      )
      dummy.position.set(p.x + sway * b.y, p.y + b.y * size, p.z)
      dummy.scale.set(b.w * size, b.h * size, b.d * size)
      dummy.updateMatrix()
      b.mesh.setMatrixAt(b.i, dummy.matrix)
      b.mesh.instanceMatrix.needsUpdate = true
      col.set(b.c)
      if (t < 0.41 || (p.kind === 1 && t < 2))
        col.lerp(impactColors[p.kind], 0.86)
      b.mesh.setColorAt(b.i, col)
      b.mesh.instanceColor.needsUpdate = true
    }
  }
  props.forEach(paint)
  return {
    avoid(v) {
      for (const p of props) {
        if (p.kind !== 3 && p.age > 0.46 && p.age < 5) continue
        const dx = v.x - p.x,
          dz = v.z - p.z,
          d = Math.hypot(dx, dz)
        const min = p.tree ? 0.58 : p.parts[0].w > 0.8 ? 0.85 : 0.46
        if (d >= min) continue
        const x = p.x + (d ? dx / d : 1) * min,
          z = p.z + (d ? dz / d : 0) * min
        if (onLand(x, z)) {
          v.x = x
          v.z = z
          v.y = surfaceY(x, z)
        }
      }
    },
    contact(point) {
      for (const p of props) {
        if (p.kind !== 3 && p.age > 0.46 && p.age < 5) continue
        if (point.y > p.y + (p.tree ? 4.6 : 1.8)) continue
        if ((point.x - p.x) ** 2 + (point.z - p.z) ** 2 < (p.tree ? 1 : 0.35)) {
          point.x = p.x
          point.z = p.z
          return true
        }
      }
      return false
    },
    hit(x, z, kind) {
      for (const p of props)
        if (Math.hypot(x - p.x, z - p.z) < 3.7) {
          p.age = 0
          p.kind = kind
          paint(p)
        }
    },
    update(dt, calm) {
      if (!calm) halo.rotation.y += dt * 0.37
      for (const p of props)
        if (p.age < 6) {
          p.age += dt
          if (
            p.age < 0.55 ||
            p.age >= 5 ||
            (p.kind === 3 && p.age < 1.85) ||
            (p.kind === 1 && p.age >= 2 && p.age < 2.2)
          )
            paint(p)
        }
    },
  }
}
