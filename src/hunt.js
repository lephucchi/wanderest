import { ground } from './physics.js'
import { clearSight, defend, reaches } from './combat/fighter.js'
import { dens } from './monsters/species.js'
export { dens }

export function spawn(index) {
  return index === 0 || index === 1 ? encounter(index) : null
}
export function encounter(index) {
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
        heading: -Math.PI / 2,
        sleep: 0,
        away: 0,
        balance: 4,
        stage: 1,
        turn: 1,
        sense: 0,
        visible: false,
      }
    : null
}
export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const passive = new Set(['idle', 'patrol', 'retreat', 'death'])
export const engaged = (m) => !!m && !passive.has(m.phase)
function enter(m, phase, time = 0) {
  m.phase = phase
  m.timer = time
}
function facing(p, m, yaw) {
  const d = distance(p, m)
  return (
    d < 0.55 ||
    (p.x - m.x) * Math.sin(yaw) + (p.z - m.z) * Math.cos(yaw) > d * 0.42
  )
}
export function attack(m, p, yaw, swing, pitch = 0) {
  if (
    !m ||
    m.hp <= 0 ||
    m.phase === 'retreat' ||
    p.x < 9.1 ||
    !reaches(p, m, yaw, pitch)
  )
    return 0
  if (m.index === 1 && !m.open) return 0
  if (m.index === 3 && !swing?.heavy && !swing?.counter && !m.open) return 0
  const exposed = m.phase === 'recover' || m.phase === 'stagger'
  const damage = (swing?.damage ?? 1) * (exposed && !swing?.counter ? 2 : 1)
  m.hp = Math.max(0, m.hp - damage)
  m.hit = 0.22
  if (!m.hp) enter(m, 'death')
  else if (m.index === 1 && m.hp <= m.max / 2 && m.stage === 1) {
    m.stage = 2
    m.open = false
    m.wind = 0.74
    m.range = 2.65
    m.speed = 3.25
    enter(m, 'stagger', 0.64)
  } else if (m.index !== 1 && !exposed) {
    m.balance -= swing?.heavy ? 3 : 1
    if (m.balance <= 0) {
      m.balance = 4
      m.open = true
      enter(m, 'stagger', 0.86)
    }
  }
  return damage
}
function move(m, x, z, step) {
  const dx = x - m.x,
    dz = z - m.z,
    k = Math.min(1, step / (Math.hypot(dx, dz) || 1))
  m.heading = Math.atan2(dx, dz)
  m.x += dx * k
  m.z += dz * k
}
function impact(m, p, guard, yaw, f) {
  const missed =
    Math.hypot(p.x - m.targetX, p.z - m.targetZ) > m.range ||
    p.y > ground(m.targetX, m.targetZ) + 0.57 ||
    !clearSight(m, p)
  const defense = missed ? 'dodge' : defend(f, guard && facing(p, m, yaw))
  m.open = !!defense
  m.turn *= -1
  enter(
    m,
    defense === 'parry' ? 'stagger' : 'recover',
    defense === 'parry' ? 1.65 : m.stage === 2 ? 0.94 : 1.32,
  )
  if (defense === 'parry') return -2
  return defense === 'block' ? -1 : defense ? 0 : m.damage
}
// wind = attack telegraph, recover = committed end of the same attack.
export function tick(m, p, dt, guard, yaw, hunting = false, f) {
  if (m.phase === 'death') return 0
  const den = dens[m.index],
    home = distance(p, den)
  m.hit = Math.max(0, m.hit - dt)
  // One backward roll from the eastern landing can cross the bank boundary.
  // Keep the encounter alive briefly, without chasing or striking on the bridge.
  if (p.x < 9.1 && p.x >= 6.5 && engaged(m) && (m.away += dt) < 3) {
    if (m.phase === 'wind') {
      m.timer -= dt
      if (m.timer <= 0) {
        m.open = true
        enter(m, 'recover', 1.32)
      }
    } else if (m.phase === 'recover' || m.phase === 'stagger') {
      m.timer -= dt
      if (m.timer <= 0) {
        m.open = false
        enter(m, 'chase')
      }
    }
    return 0
  }
  m.away = 0
  if (p.x < 9.1) {
    if (m.phase !== 'idle' || m.hp < m.max) Object.assign(m, encounter(m.index))
    return 0
  }
  if (home > 7.3 && engaged(m)) enter(m, 'retreat')
  if (m.phase === 'retreat') {
    move(m, den.x, den.z, dt * 3)
    if (distance(m, den) < 0.08) Object.assign(m, encounter(m.index))
    return 0
  }
  if (home > 8) {
    m.sleep += dt
    if (m.sleep < 0.35) return 0
    dt = m.sleep
  }
  m.sleep = 0
  const d = distance(m, p)
  m.timer -= dt
  if (m.phase === 'wind') {
    if (m.index === 5 && m.timer > 0.42) {
      m.targetX = p.x
      m.targetZ = p.z
    }
    if (m.timer > 0) return 0
    return impact(m, p, guard, yaw, f)
  }
  if ((m.phase === 'recover' || m.phase === 'stagger') && m.timer > 0) return 0
  m.open = false
  m.sense -= dt
  if (m.sense <= 0 || m.hit > 0) {
    m.visible = clearSight(m, p)
    m.sense = 0.12
  }
  if (!engaged(m)) {
    const seen =
      (p.x - m.x) * Math.sin(m.heading) + (p.z - m.z) * Math.cos(m.heading) >
      d * 0.2
    if (
      home > 7.3 ||
      !m.visible ||
      (d > 1.96 && !m.hit && (!seen || d > (hunting ? 5.6 : 3.25)))
    ) {
      if (
        home <= 7.3 &&
        (m.hit || (d < 3.5 && (Math.hypot(p.vx, p.vz) > 3.7 || hunting)))
      ) {
        m.targetX = p.x
        m.targetZ = p.z
        enter(m, 'investigate', 1.1)
      } else {
        if (m.timer <= -1.6 && m.phase === 'idle') enter(m, 'patrol', 2.4)
        if (m.phase === 'patrol') {
          move(
            m,
            den.x + Math.sin(m.timer * 2.62) * 0.75,
            den.z + 0.55 * Math.sin(m.timer * 1.31),
            dt * 0.94,
          )
          if (m.timer <= 0) enter(m, 'idle')
        }
        return 0
      }
    }
  }
  if (!m.visible && m.phase !== 'investigate') enter(m, 'investigate', 1.1)
  if (m.phase === 'investigate' && (!m.visible || m.timer > 0.5)) {
    if (m.timer <= 0) enter(m, 'retreat')
    else if (m.visible) move(m, m.targetX, m.targetZ, dt * 1.3)
    else m.heading = Math.atan2(p.x - m.x, p.z - m.z)
    return 0
  }
  m.targetX = p.x
  m.targetZ = p.z
  m.heading = Math.atan2(p.x - m.x, p.z - m.z)
  const reach = m.index === 2 ? 4.1 : m.index === 5 ? 3.6 : 1.95
  if (m.index === 2 && d < 1.5 && distance(m, den) < 3 && m.timer > -0.45) {
    m.x -= Math.sin(m.heading) * dt * 2
    m.z -= Math.cos(m.heading) * dt * 2
    m.phase = 'chase'
  } else if (d < reach) enter(m, 'wind', m.wind)
  else {
    m.phase = 'chase'
    const side = m.index === 4 ? m.turn * d * 0.7 : 0
    move(
      m,
      p.x + side * Math.cos(m.heading),
      p.z - side * Math.sin(m.heading),
      m.speed * dt,
    )
  }
  return 0
}
export function reward(state, m) {
  if (!m || m.hp !== 0) return false
  if (m.index < 2) {
    if (state.hunt !== m.index) return false
    state.hunt++
  } else {
    if (state.east.contract !== m.index) return false
    const bit = 1 << (m.index - 2)
    if (state.east.wins & bit) return false
    state.east.wins |= bit
    state.east.contract = 0
  }
  state.farm.gold += m.index === 1 ? 14 : 6
  state.stone += m.index === 1 ? 4 : 2
  if (state.east) {
    state.east.shards = Math.min(
      999,
      state.east.shards + (m.index === 1 ? 2 : 1),
    )
    state.east.xp = Math.min(12, state.east.xp + 1)
  }
  return true
}
