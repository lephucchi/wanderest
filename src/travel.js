import { clamp } from './physics.js'

export const places = [
  'Thung lũng Hổ Phách',
  'Đỉnh Biển Mây',
  'Mũi Đèn Đỏ',
  'Đèo Cực Quang',
  'Đồng Hoa Gió',
  'Rừng Đom Đóm',
  'Mirrorlake',
]

// Names, positions and tones form a tiny melody unique to each walk.
export const trails = {
  4: [
    [0, -4, 'Lời chào của gió', 392],
    [-9, -12, 'Nắng trên triền hoa', 494],
    [10, -14, 'Cánh buồm trên đồi', 587],
  ],
  5: [
    [0, -5, 'Đốm sáng đầu tiên', 330],
    [9, -12, 'Suối sao', 440],
    [-10, -14, 'Vòm trăng', 523],
  ],
}

export const mill = [6.6, -18.25, 2.36]
const obstacles = {
  4: [mill],
  5: trails[5].flatMap(([x, z]) => [
    [x - 2.4, z, 0.79],
    [x + 2.4, z, 0.79],
  ]),
}
export const radius = (id) => (trails[id] ? 22 : 11.8)
export function discover(id, x, z, found) {
  const trail = trails[id]
  if (!trail) return
  for (let i = 0; i < trail.length; i++) {
    const [tx, tz, name, tone] = trail[i]
    const bit = 1 << ((id - 4) * 3 + i)
    if (!(found & bit) && Math.hypot(x - tx, z - tz) <= 2.1)
      return { found: found | bit, name, tone, i }
  }
}
export const trailMask = (id, found) =>
  trails[id] ? (found >> ((id - 4) * 3)) & 7 : 0

export function elevation(id, x, z) {
  const r = Math.hypot(x, z)
  const roll =
    Math.sin(x * 0.36 + z * 0.23) * 0.43 +
    Math.sin(z * 0.55 - x * 0.11) * 0.25 +
    Math.cos(x * 0.7) * 0.09
  return (
    roll * (id === 2 ? 0.45 : 1) -
    Math.max(0, r - (radius(id) - 1.8)) ** 2 * 0.14
  )
}
export function moveVisitor(v, id, dx, dz, dt) {
  const blend = 1 - Math.exp(-dt * 14)
  v.vx += (dx - v.vx) * blend
  v.vz += (dz - v.vz) * blend
  const x = v.x + v.vx * dt,
    z = v.z + v.vz * dt
  const scale = 1 / Math.max(1, Math.hypot(x, z) / radius(id))
  v.x = x * scale
  v.z = z * scale
  if (obstacles[id])
    for (const [cx, cz, r] of obstacles[id]) {
      const u = v.x - cx,
        w = v.z - cz,
        d = Math.hypot(u, w)
      if (d >= r) continue
      v.x = cx + (d ? u / d : 0) * r
      v.z = cz + (d ? w / d : 1) * r
    }
  v.y = elevation(id, v.x, v.z)
}
export function visitPoint(id, saved) {
  const valid =
    saved?.place === id &&
    Number.isFinite(saved.x) &&
    Number.isFinite(saved.z) &&
    Math.hypot(saved.x, saved.z) <= radius(id) + 0.01
  const x = valid ? saved.x : 0,
    z = valid ? saved.z : 3
  return {
    x,
    z,
    y: elevation(id, x, z),
    vx: 0,
    vz: 0,
    grounded: true,
    yaw: valid && Number.isFinite(saved.yaw) ? saved.yaw : 0,
    pitch:
      valid && Number.isFinite(saved.pitch)
        ? clamp(saved.pitch, -1.45, 1.45)
        : id === 3
          ? -0.24
          : -0.09,
  }
}
