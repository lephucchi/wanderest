import { clamp } from './physics.js'

export const island = { x: 9, z: -15, r: 7.3 }
export const pier = { x: 3, z: -7 }
export const berth = { x: 0.57, z: -8.53 }
export const spells = ['Hỏa', 'Băng', 'Lôi', 'Phong']

// Island coordinates: a straight timber walk from the pier to the high bank.
export function local(x, z) {
  const u = x - pier.x,
    w = z - pier.z
  return { along: u * 0.6 - w * 0.8, side: u * 0.8 + w * 0.6 }
}
export function onLand(x, z) {
  const { along, side } = local(x, z)
  return (
    Math.hypot(x - island.x, z - island.z) <= 7 ||
    (along >= 0 && along <= 5.6 && Math.abs(side) <= 0.88)
  )
}
export function surfaceY(x, z) {
  const r = Math.hypot(x - island.x, z - island.z),
    { along, side } = local(x, z)
  const hill = Math.max(0, (7.3 - r) * 0.27) * (1 + 0.09 * Math.sin(x * 2 + z))
  return Math.abs(side) <= 1.05 && along >= -0.2 && along < 5.7
    ? Math.max(0.55, hill)
    : hill
}
export function nearPier(v) {
  return Math.hypot(v.x - pier.x, v.z - pier.z) < (v.ashore ? 3.2 : 5.5)
}
export function changeDeck(v) {
  if (!nearPier(v)) return false
  v.ashore = !v.ashore
  v.grounded = v.ashore
  v.vx = v.vz = v.turn = v.effort = 0
  v.anchored = v.ashore
  if (v.ashore) {
    v.x = pier.x + 0.6
    v.z = pier.z - 0.8
    v.y = surfaceY(v.x, v.z)
    v.yaw = -Math.atan2(0.6, 0.8)
  } else {
    v.x = berth.x
    v.z = berth.z
    v.y = 0
    v.heading = v.yaw = Math.PI - Math.atan2(0.6, 0.8)
  }
  return true
}
export function walkIsland(v, dx, dz, dt) {
  const blend = -Math.expm1(-dt * 15)
  v.vx += (dx - v.vx) * blend
  v.vz += (dz - v.vz) * blend
  let x = v.x + v.vx * dt,
    z = v.z + v.vz * dt
  if (!onLand(x, z)) {
    const { along, side } = local(x, z)
    const a = clamp(along, 0.001, 5.599),
      s = clamp(side, -0.879, 0.879)
    const u = pier.x + a * 0.6 + s * 0.8,
      w = pier.z - a * 0.8 + s * 0.6
    const r = Math.hypot(x - island.x, z - island.z)
    if (Math.hypot(x - u, z - w) < r - 7) {
      x = u
      z = w
    } else {
      x = island.x + ((x - island.x) * 6.999) / r
      z = island.z + ((z - island.z) * 6.999) / r
    }
  }
  v.x = x
  v.z = z
  v.y = surfaceY(x, z)
}
export function keepClear(v) {
  for (const { x, z, r } of hazards) {
    const dx = v.x - x,
      dz = v.z - z,
      d = Math.hypot(dx, dz)
    if (d >= r) continue
    const nx = d ? dx / d : -1,
      nz = d ? dz / d : 0
    v.x = x + nx * r
    v.z = z + nz * r
    const impact = Math.min(0, v.vx * nx + v.vz * nz)
    v.vx -= impact * nx
    v.vz -= impact * nz
  }
}
const hazards = [
  { ...island, r: 9.3 },
  { ...pier, r: 2.75 },
]
