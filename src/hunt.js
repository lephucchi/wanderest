import { ground } from './physics.js'

export const dens = [
  {
    x: 14,
    z: -4,
    label: 'Nanh Sương',
    hp: 4,
    range: 1.65,
    damage: 24,
    wind: 0.88,
  },
  { x: 15, z: 5, label: 'Chúa Rễ', hp: 7, range: 2.25, damage: 36, wind: 1.06 },
]
export function spawn(index) {
  const den = dens[index]
  return den
    ? {
        ...den,
        index,
        max: den.hp,
        phase: 'idle',
        timer: 0,
        hit: 0,
        open: false,
        targetX: den.x,
        targetZ: den.z,
      }
    : null
}
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
function facing(p, m, yaw) {
  const d = distance(p, m)
  return (
    d < 0.55 ||
    (p.x - m.x) * Math.sin(yaw) + (p.z - m.z) * Math.cos(yaw) > d * 0.42
  )
}
export function attack(m, p, yaw) {
  if (!m || m.hp <= 0 || distance(p, m) > 2.55 || !facing(p, m, yaw)) return 0
  if (m.index === 1 && !m.open) return 0
  const damage = m.phase === 'recover' ? 2 : 1
  m.hp = Math.max(0, m.hp - damage)
  m.hit = 0.22
  return damage
}
export function tick(m, p, dt, guard, yaw, hunting = false) {
  const den = dens[m.index]
  const d = distance(m, p)
  m.hit = Math.max(0, m.hit - dt)
  if (distance(p, den) > 7.3 || p.x < 9.1) {
    if (m.phase !== 'idle') Object.assign(m, spawn(m.index))
    return 0
  }
  if (m.phase === 'idle' && d > (hunting ? 5.6 : 3.25)) return 0
  m.timer -= dt
  if (m.phase === 'wind') {
    if (m.timer > 0) return 0
    m.phase = 'recover'
    m.timer = 1.32
    const dodged =
      Math.hypot(p.x - m.targetX, p.z - m.targetZ) > m.range ||
      p.y > ground(p.x, p.z) + 0.57
    m.open = dodged || (guard && facing(p, m, yaw))
    if (dodged) return 0
    return m.open ? -1 : m.damage
  }
  if (m.phase === 'recover' && m.timer > 0) return 0
  m.open = false
  m.phase = 'chase'
  if (d < 1.95) {
    m.phase = 'wind'
    m.timer = m.wind
    m.targetX = p.x
    m.targetZ = p.z
  } else {
    const step = Math.min(1, ((m.index ? 2.7 : 2.2) * dt) / d)
    m.x += (p.x - m.x) * step
    m.z += (p.z - m.z) * step
  }
  return 0
}
export function reward(state, m) {
  if (!m || m.hp !== 0 || state.hunt !== m.index) return false
  state.hunt++
  state.farm.gold += m.index ? 14 : 6
  state.stone += m.index ? 4 : 2
  return true
}
