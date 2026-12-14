import { contact, ground, solids } from '../physics.js'

export function fighter() {
  return {
    stamina: 100,
    regen: 0,
    combo: 0,
    chain: 0,
    counter: 0,
    heavy: 0,
    dodge: 0,
    roll: 0,
    vx: 0,
    vz: 0,
    parry: 0,
    lock: 0,
    shake: 0,
    freeze: 0,
    practice: 0,
    variant: 0,
    swing: null,
    blocking: false,
  }
}
function spend(f, cost) {
  if (f.stamina < cost) return false
  f.stamina -= cost
  f.regen = 0.54
  return true
}
export function begin(f, heavy = false) {
  const counter = f.counter > 0
  if (
    f.swing ||
    f.roll ||
    (heavy && f.heavy) ||
    !spend(f, counter ? 6 : heavy ? 29 : 13)
  )
    return
  const finisher = heavy && f.combo === 2
  if (heavy) f.heavy = 1.45
  f.counter = 0
  f.parry = 0
  f.combo = heavy || counter ? 0 : (f.combo % 2) + 1
  f.chain = 1.14
  f.variant = counter ? 4 : heavy ? 3 : f.combo
  const duration = counter ? 0.36 : heavy ? 0.78 : 0.43
  return (f.swing = {
    heavy,
    counter,
    finisher,
    duration,
    impact: duration * 0.41,
    damage: counter ? 3 : finisher ? 4 : heavy ? 2 : 1,
  })
}
export function dodge(f, dx, dz, yaw) {
  if (f.swing || f.dodge || !spend(f, 24)) return false
  const length = Math.hypot(dx, dz)
  f.vx = length ? dx / length : Math.sin(yaw)
  f.vz = length ? dz / length : Math.cos(yaw)
  f.roll = 0.28
  f.dodge = 1.1
  f.parry = 0
  return true
}
const timers = [
  'regen',
  'chain',
  'counter',
  'heavy',
  'dodge',
  'roll',
  'parry',
  'lock',
  'shake',
]
export function advanceFighter(f, dt, guard, rank) {
  for (const key of timers) f[key] = Math.max(0, f[key] - dt)
  if (!f.chain) f.combo = 0
  if (!guard) f.parry = 0
  if (guard && !f.blocking && !f.lock && !f.roll && !f.swing) {
    f.parry = 0.18
    f.lock = 0.65
  }
  f.blocking = guard
  if (!f.regen && !f.roll)
    f.stamina = Math.min(100, f.stamina + dt * (guard ? 7 : 23 + rank))
  const swing = f.swing
  if (swing && (swing.impact -= dt) <= 0) {
    f.swing = null
    return swing
  }
}
export function defend(f, guard) {
  if (f?.roll > 0.055) return 'dodge'
  if (!guard) return ''
  if (!f) return 'block'
  if (f.parry) {
    f.parry = 0
    f.counter = 1.2
    f.stamina = Math.min(100, f.stamina + 18)
    return 'parry'
  }
  return spend(f, 19) ? 'block' : ''
}

// Sample the segment at chest height against the same solid volumes as movement.
export function clearSight(a, b) {
  const dx = b.x - a.x,
    dz = b.z - a.z
  const y = (a.y ?? ground(a.x, a.z)) + 1.16
  const dy = (b.y ?? ground(b.x, b.z)) + 1.16 - y
  for (const o of solids) {
    const r = o.r || o.w + o.d
    if (
      Math.abs(a.x - o.x) > Math.abs(dx) + r ||
      Math.abs(a.z - o.z) > Math.abs(dz) + r
    )
      continue
    const n = Math.ceil(Math.hypot(dx, dz) / 0.12)
    for (let i = 1; i < n; i++) {
      const t = i / n
      if (
        contact(a.x + dx * t, a.z + dz * t, 0.06, o) &&
        y + dy * t < ground(o.x, o.z) + o.h
      )
        return false
    }
  }
  return true
}
// Closest point of a swept sphere along the player's pitched attack axis.
export function reaches(p, m, yaw, pitch = 0) {
  const x = m.x - p.x,
    z = m.z - p.z,
    y = ground(m.x, m.z) + 1.23 - p.y - 1.32
  const along =
    -(x * Math.sin(yaw) + z * Math.cos(yaw)) * Math.cos(pitch) -
    y * Math.sin(pitch)
  const t = Math.max(0, Math.min(1.85, along))
  const radius = m.index === 1 ? 0.97 : 0.81
  return (
    along >= 0 &&
    x * x + y * y + z * z - 2 * t * along + t * t <= radius * radius &&
    clearSight(p, m)
  )
}
