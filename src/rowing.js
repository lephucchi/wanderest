import { keepClear, onLand, surfaceY } from './islet.js'
import { clamp } from './physics.js'

export const lakeId = 6
export const shore = 31

export function launch(saved) {
  const valid =
    saved?.place === lakeId &&
    Number.isFinite(saved.x) &&
    Number.isFinite(saved.z) &&
    Math.hypot(saved.x, saved.z) <= shore + 0.001
  const angle = (key, fallback) =>
    valid && Number.isFinite(saved[key])
      ? Math.atan2(Math.sin(saved[key]), Math.cos(saved[key]))
      : fallback
  const ashore = valid && saved.ashore === true && onLand(saved.x, saved.z)
  const v = {
    x: valid ? saved.x : 0,
    z: valid ? saved.z : 12,
    y: 0,
    vx: 0,
    vz: 0,
    grounded: ashore,
    ashore,
    yaw: angle('yaw', 0),
    pitch: clamp(angle('pitch', 0.11), -1.37, 1.42),
    heading: angle('heading', 0),
    anchored: valid && saved.anchored === true,
    turn: 0,
    cycle: 0,
    effort: 0,
    time: 0,
  }
  if (ashore) {
    v.y = surfaceY(v.x, v.z)
    v.anchored = true
  } else keepClear(v)
  return v
}

export function anchor(v) {
  v.anchored = !v.anchored
  v.vx = v.vz = v.turn = v.effort = 0
}

// The hull coasts between strokes. Resolve the current along the shoreline
// instead of reflecting the velocity back toward the camera.
export function row(v, forward, helm, dt, calm = false) {
  if (v.anchored || v.ashore) return 0
  forward = clamp(forward, -1, 1)
  helm = clamp(helm, -1, 1)
  const start = v.heading
  const steps = Math.max(1, Math.ceil(dt * 90))
  const h = dt / steps
  for (let i = 0; i < steps; i++) {
    v.time += h
    v.turn += (-helm * 1.16 - v.turn) * -Math.expm1(-6 * h)
    v.heading += v.turn * h
    const power = Math.max(Math.abs(forward), Math.abs(helm) * 0.56)
    v.effort += (power - v.effort) * -Math.expm1(-5 * h)
    v.cycle =
      (v.cycle + h * (2.6 + 1.35 * power) * Math.sign(forward || 1)) %
      (2 * Math.PI)
    const speed =
      (forward < 0 ? 2.5 : 4.4) * forward * (1 + 0.42 * Math.sin(v.cycle))
    const drag = -Math.expm1(-h * (power ? 1.86 : 0.81))
    const drift = calm ? 0 : 0.15
    v.vx +=
      (-Math.sin(v.heading) * speed + drift * Math.cos(v.time * 0.15) - v.vx) *
      drag
    v.vz +=
      (-Math.cos(v.heading) * speed -
        drift * Math.sin(0.6 + v.time * 0.11) -
        v.vz) *
      drag
    v.x += v.vx * h
    v.z += v.vz * h
    keepClear(v)
    const r = Math.hypot(v.x, v.z)
    if (r > shore) {
      const x = v.x / r,
        z = v.z / r
      v.x = shore * x
      v.z = shore * z
      const out = Math.max(0, x * v.vx + z * v.vz)
      v.vx -= x * out
      v.vz -= z * out
    }
  }
  const turn = v.heading - start
  v.heading %= Math.PI * 2
  return turn
}
