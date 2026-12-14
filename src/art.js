import * as T from 'three'
import {
  stonework,
  roofTiles,
  oldWall,
  wool,
  wood,
  bark,
  chalk,
  leather,
  mud,
  patina as steel,
} from './surfaces.js'
import stumpData from '../assets/stump2600.bin'
import stumpColor from '../assets/stump.webp'
import high from '../assets/rock720.bin'
import low from '../assets/rock140.bin'
import image from '../assets/boulder.webp'
export const pi = Math.PI,
  tau = pi * 2
let seed = 131946
export const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
export const range = (a, b) => a + (b - a) * rand(),
  pick = (a) => a[Math.floor(rand() * a.length)]
export const tint = (c, m) => new T.Color(c).multiplyScalar(m)
export function group(parent, x = 0, y = 0, z = 0) {
  const o = new T.Group()
  parent.add(o)
  o.position.set(x, y, z)
  return o
}
const cube = new T.BoxGeometry(),
  icos = [0, 1, 2].map((i) => new T.IcosahedronGeometry(1, i))
const cylinders = new Map()
const basic = new T.MeshLambertMaterial({ vertexColors: true })

const glow = new T.MeshBasicMaterial({ vertexColors: true })
const tex = new T.TextureLoader().load(image)
tex.flipY = false
tex.colorSpace = T.SRGBColorSpace
const rockMat = new T.MeshLambertMaterial({ map: tex, vertexColors: true })
function scan(buf) {
  const a = new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4),
    n = a[0],
    g = new T.BufferGeometry()
  const verts = new T.InterleavedBuffer(a.slice(2, 2 + 5 * n), 5)
  g.setAttribute('position', new T.InterleavedBufferAttribute(verts, 3, 0))
  g.setAttribute('uv', new T.InterleavedBufferAttribute(verts, 2, 3))
  g.setIndex(Array.from(a.slice(2 + 5 * n)))
  g.computeVertexNormals()
  return g
}
const stumpTex = new T.TextureLoader().load(stumpColor)
stumpTex.flipY = false
stumpTex.colorSpace = T.SRGBColorSpace
const stumpMat = new T.MeshLambertMaterial({
  map: stumpTex,
  vertexColors: true,
})
const stump = scan(stumpData)
export const rocks = [scan(low), scan(high)]
const blade = new T.BufferGeometry()
blade.setAttribute(
  'position',
  new T.Float32BufferAttribute([-0.6, -0.5, 0, 0.6, -0.5, 0, 0, 0.5, 0], 3),
)
blade.setAttribute(
  'normal',
  new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3),
)
const leaf = new T.MeshLambertMaterial({
  vertexColors: true,
  side: T.DoubleSide,
})
const temp = new T.Object3D(),
  vec = new T.Vector3(),
  norm = new T.Matrix3(),
  col = new T.Color()
export class Batch {
  constructor(parent, x, y, z) {
    this.root = group(parent, x, y, z)
    this.data = new Map()
  }
  add(
    shape,
    color,
    x,
    y,
    z,
    w,
    h,
    d,
    rx = 0,
    ry = 0,
    rz = 0,
    material = basic,
  ) {
    if (material === basic) {
      if ([0x402923, 0x785135, 0xa17c51].includes(color)) material = wood
      else if ([0xf2d5ad, 0x9a9284].includes(color)) material = chalk
      else if ([0x583120, 0x44281b].includes(color)) material = leather
      else if (color === 0x633b29) material = mud
    }
    if (material === basic && color?.isColor && shape === cube)
      material = w === 0.48 || w === 0.46 ? chalk : wood
    temp.position.set(x, y, z)
    temp.scale.set(w, h, d)
    if (rx?.isQuaternion) temp.quaternion.copy(rx)
    else temp.rotation.set(rx, ry, rz, 'YXZ')
    temp.updateMatrix()
    norm.getNormalMatrix(temp.matrix)
    if (!this.data.has(material))
      this.data.set(material, { p: [], n: [], c: [], uv: [], ix: [] })
    const { p, n, c, uv, ix } = this.data.get(material)
    const offset = p.length / 3,
      { position, normal, uv: coord } = shape.attributes
    col.set(color)
    for (let i = 0; i < position.count; i++) {
      vec.fromBufferAttribute(position, i).applyMatrix4(temp.matrix)
      p.push(vec.x, vec.y, vec.z)
      vec.fromBufferAttribute(normal, i).applyNormalMatrix(norm)
      n.push(vec.x, vec.y, vec.z)
      const light = shape === blade ? (i === 2 ? 1.62 : 0.36) : 1
      c.push(col.r * light, col.g * light, col.b * light)
      if (
        material === stumpMat ||
        material === rockMat ||
        material.userData.card
      )
        uv.push(coord.getX(i), coord.getY(i))
      else if (material.map || material.normalMap) {
        const ax = Math.abs(vec.x),
          ay = Math.abs(vec.y),
          az = Math.abs(vec.z)
        const at = offset * 3 + i * 3,
          X = p[at],
          Y = p[at + 1],
          Z = p[at + 2]
        const a = ax > az ? Z : X,
          b = ay > Math.max(ax, az) ? (ax > az ? X : Z) : Y
        if (material === stonework || material === oldWall)
          uv.push(a * 0.272, b * 0.28)
        else if (material === roofTiles) uv.push(Z * 0.42, Y * 0.54)
        else if (material === steel) uv.push(a * 1.34, b * 1.34)
        else if (material === wood) {
          if (h > Math.max(w, d))
            uv.push(b === Y ? a * 0.42 + z * 0.31 : Z, Y * 0.64 + x)
          else uv.push(b * 0.46 + x * 0.1, a * 0.67)
        } else if (material === bark) uv.push(a * 0.66, b * 0.36)
        else if (material === chalk || material === mud)
          uv.push(a * 0.5, b * 0.5)
        else uv.push(a * 3.6, b * 3.6)
      }
    }
    if (shape.index) for (const k of shape.index.array) ix.push(offset + k)
    else for (let i = 0; i < position.count; i++) ix.push(offset + i)
  }
  box(c, x, y, z, w, h, d, rx, ry, rz, m) {
    this.add(cube, c, x, y, z, w, h, d, rx, ry, rz, m)
  }
  ball(c, x, y, z, w, h = w, d = w, level = 0, rx, ry, rz, m) {
    this.add(icos[level], c, x, y, z, w, h, d, rx, ry, rz, m)
  }
  cyl(c, x, y, z, r, h, ratio = 1, sides = 10, rx, ry, rz, m) {
    const key = sides + ':' + ratio
    if (!cylinders.has(key))
      cylinders.set(
        key,
        new T.CylinderGeometry(
          ratio,
          1,
          1,
          sides,
          1,
          sides === 3 || ratio < 0.05,
        ),
      )
    this.add(cylinders.get(key), c, x, y, z, r, h, r, rx, ry, rz, m)
  }
  blade(c, x, y, z, w, h, rx, ry, rz) {
    this.add(blade, c, x, y, z, w, h, 1, rx, ry, rz, leaf)
  }
  beam(c, a, b, w, d = w) {
    const u = new T.Vector3(...a),
      v = new T.Vector3(...b),
      dir = v.clone().sub(u)
    const mid = u.add(v).multiplyScalar(0.5)
    this.box(
      c,
      mid.x,
      mid.y,
      mid.z,
      w,
      dir.length(),
      d,
      new T.Quaternion().setFromUnitVectors(
        new T.Vector3(0, 1, 0),
        dir.normalize(),
      ),
    )
  }
  stump(x, y, z, s, a) {
    this.add(stump, 0xeae6df, x, y, z, s, s, s, 0, a, 0, stumpMat)
  }
  stone(x, y, z, s, turn, lod) {
    this.add(rocks[+lod], 0xbdb6a0, x, y, z, s, s, s, 0, turn, 0, rockMat)
  }
  finish(shadow = true) {
    for (const [mat, { p, n, c, uv, ix }] of this.data) {
      const geo = new T.BufferGeometry()
      for (const [name, a] of [
        ['position', p],
        ['normal', n],
        ['color', c],
        ['uv', uv],
      ])
        if (a.length)
          geo.setAttribute(
            name,
            new T.Float32BufferAttribute(a, name === 'uv' ? 2 : 3),
          )
      geo.setIndex(ix)
      const m = new T.Mesh(geo, mat)
      m.castShadow = shadow && mat !== glow
      m.receiveShadow = true
      this.root.add(m)
    }
    this.data.clear()
    return this.root
  }
}
export { glow, steel }
const canvas = document.createElement('canvas')
canvas.width = canvas.height = 64
const g = canvas.getContext('2d'),
  grad = g.createRadialGradient(32, 32, 3, 32, 32, 32)
grad.addColorStop(0, '#fff')
grad.addColorStop(1, '#ffffff00')
g.fillStyle = grad
g.fillRect(0, 0, 64, 64)
export const soft = new T.CanvasTexture(canvas)
const plane = new T.PlaneGeometry(1, 1)
export function shade(parent, w, d, alpha = 0.46) {
  const s = new T.Mesh(
    plane,
    new T.MeshBasicMaterial({
      color: 0x301c23,
      map: soft,
      transparent: true,
      opacity: alpha,
      depthWrite: false,
    }),
  )
  s.rotation.x = -pi / 2
  s.scale.set(w, d, 1)
  parent.add(s)
  return s
}
