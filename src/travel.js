import { clamp } from './physics.js'

export const places = [
  'Thung lũng Hổ Phách',
  'Đỉnh Biển Mây',
  'Mũi Đèn Đỏ',
  'Đèo Cực Quang',
]
export function elevation(id, x, z) {
  const r = Math.hypot(x, z)
  const roll =
    Math.sin(x * 0.36 + z * 0.23) * 0.43 +
    Math.sin(z * 0.55 - x * 0.11) * 0.25 +
    Math.cos(x * 0.7) * 0.09
  return roll * (id === 2 ? 0.45 : 1) - Math.max(0, r - 10) ** 2 * 0.14
}
export function moveVisitor(v, id, dx, dz, dt) {
  const blend = 1 - Math.exp(-dt * 14)
  v.vx += (dx - v.vx) * blend
  v.vz += (dz - v.vz) * blend
  const x = v.x + v.vx * dt,
    z = v.z + v.vz * dt
  const scale = 1 / Math.max(1, Math.hypot(x, z) / 11.8)
  v.x = x * scale
  v.z = z * scale
  v.y = elevation(id, v.x, v.z)
}
export function visitPoint(id, saved) {
  const valid =
    saved?.place === id &&
    Number.isFinite(saved.x) &&
    Number.isFinite(saved.z) &&
    Math.hypot(saved.x, saved.z) <= 11.81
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
