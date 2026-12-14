export const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
export const stream = (z) => 6.95 + 1.15 * Math.sin(z * 0.24)
export const terrainHeight = (x, z) => {
  const bank = clamp((Math.abs(x - stream(z)) - 1.14) / 0.8, 0, 1)
  const hill =
    clamp((-z - 10) / 8, 0, 1) * 1.85 + Math.max(0, Math.abs(x) - 9) * 0.17
  return (
    (hill +
      0.09 * Math.sin(x * 0.75) * Math.cos(z * 0.69) +
      0.055 * Math.sin(z * 1.3 + x * 0.5)) *
      bank -
    1.08 * (1 - bank)
  )
}
export const bridgeZ = -3.33
export function ground(x, z) {
  const y = terrainHeight(x, z)
  if (Math.abs(z - bridgeZ) > 0.91) return y
  const deck = clamp((2.79 - Math.abs(x - 6.11)) / 0.65, 0, 1)
  return y + (0.255 - y) * deck
}
export const solids = []
export function wall(x, z, w, d, h = 1.2, yaw = 0) {
  solids.push({
    x,
    z,
    w: w / 2,
    d: d / 2,
    h,
    c: Math.cos(yaw),
    s: Math.sin(yaw),
  })
}
export function trunk(x, z, r, h = 3) {
  solids.push({ x, z, r, h })
}
export function body(x, z, r = 0.35) {
  return { x, z, r, y: ground(x, z), vx: 0, vy: 0, vz: 0, grounded: true }
}
export function reflect(b, nx, nz, bounce = 0) {
  const closing = b.vx * nx + b.vz * nz
  if (closing < 0) {
    b.vx -= (1 + bounce) * closing * nx
    b.vz -= (1 + bounce) * closing * nz
  }
}
// Circle against oriented rectangle including the case where the centre is inside.
export function contact(x, z, r, o) {
  const dx = x - o.x,
    dz = z - o.z
  if (o.r) {
    const d = Math.hypot(dx, dz)
    if (d >= r + o.r) return
    return [d ? dx / d : 1, d ? dz / d : 0, r + o.r - d]
  }
  const u = o.c * dx - o.s * dz,
    v = o.s * dx + o.c * dz
  const a = u - clamp(u, -o.w, o.w),
    b = v - clamp(v, -o.d, o.d)
  const dist = Math.hypot(a, b)
  if (dist >= r) return
  let nx,
    nz,
    depth = r - dist
  if (dist > 1e-7) {
    nx = a / dist
    nz = b / dist
  } else if (o.w - Math.abs(u) < o.d - Math.abs(v)) {
    nx = u < 0 ? -1 : 1
    nz = 0
    depth += o.w - Math.abs(u)
  } else {
    nx = 0
    nz = v < 0 ? -1 : 1
    depth += o.d - Math.abs(v)
  }
  return [nx * o.c + nz * o.s, nz * o.c - nx * o.s, depth]
}
export function integrate(b, dt, bounce = 0) {
  b.vy -= 18 * dt
  b.y += b.vy * dt
  b.x += b.vx * dt
  b.z += b.vz * dt
  for (let pass = 0; pass < 3; pass++) {
    let collided = false
    for (const o of solids) {
      if (ground(o.x, o.z) + o.h < b.y - 0.02) continue
      const hit = contact(b.x, b.z, b.r, o)
      if (!hit) continue
      const [nx, nz, depth] = hit
      b.x += nx * depth
      b.z += nz * depth
      reflect(b, nx, nz, bounce)
      collided = true
    }
    if (!collided) break
  }
  const px = b.x,
    pz = b.z
  b.z = clamp(b.z, -12, 18)
  const channel = stream(b.z),
    clearance = 1.77 + b.r
  // The bridge connects both banks. Its railings must constrain lateral
  // motion even when the player approaches the corner diagonally.
  if (Math.abs(b.z - bridgeZ) > 0.91 - b.r) {
    if (
      Math.abs(b.x - channel) < clearance - 0.24 &&
      Math.abs(pz - b.vz * dt - bridgeZ) <= 0.91 - b.r + 0.001
    ) {
      b.z = bridgeZ + Math.sign(b.z - bridgeZ) * (0.91 - b.r)
    } else if (b.x < channel) b.x = Math.min(b.x, channel - clearance)
    else b.x = Math.max(b.x, channel + clearance)
  }
  b.x = clamp(b.x, -20, 20)
  if (px !== b.x) b.vx = 0
  if (pz !== b.z) b.vz = 0
  const floor = ground(b.x, b.z)
  if (b.y <= floor || (b.grounded && b.vy <= 0 && b.y - floor < 0.075)) {
    b.y = floor
    b.vy = 0
    b.grounded = true
  } else b.grounded = false
}
export function steer(b, dx, dz, dt) {
  const strength = b.grounded ? (dx || dz ? 14 : 19) : 3.5
  const t = 1 - Math.exp(-dt * strength)
  b.vx += (dx - b.vx) * t
  b.vz += (dz - b.vz) * t
}
// Euler integration of drive torque vs. speed-dependent fluid resistance.
export function wheelStep(w, dt, flow) {
  const drive = flow * 1.38
  const drag = 0.85 * w.speed + 0.71 * w.speed * Math.abs(w.speed)
  w.speed += ((drive - drag) * dt) / 2.35
  w.angle += w.speed * dt
}
export function repel(blob, hero) {
  const dx = blob.x - hero.x,
    dz = blob.z - hero.z,
    len = Math.hypot(dx, dz)
  if (len > 1.78 || Math.abs(blob.y - hero.y) > 1.55) return false
  const nx = len ? dx / len : 0,
    nz = len ? dz / len : -1
  reflect(blob, nx, nz, 0.65)
  blob.vx += nx * 4
  blob.vz += nz * 4
  blob.vy = 5.2
  blob.grounded = false
  return true
}

// Rotate input into camera space. Preserve the magnitude of a partly moved stick.
export function movement(
  x,
  z,
  yaw,
  { working = false, blocking = false, sprint = false } = {},
) {
  const pace = working ? 0 : blocking ? 2.32 : sprint ? 5.65 : 3.56
  const k = pace / Math.max(1, Math.hypot(x, z))
  return {
    dx: (x * Math.cos(yaw) + z * Math.sin(yaw)) * k,
    dz: (z * Math.cos(yaw) - x * Math.sin(yaw)) * k,
  }
}
