import { clearSight, defend } from './fighter.js'
import { ground } from '../physics.js'

export function focusState() {
  return { target: null, blind: 0, scan: 0, yaw: 0, pitch: 0 }
}
export function toggleFocus(f, m, p) {
  if (
    f.target ||
    !m ||
    !m.hp ||
    p.x < 6.5 ||
    m.phase === 'retreat' ||
    Math.hypot(m.x - p.x, m.z - p.z) > 7 ||
    !clearSight(p, m)
  ) {
    f.target = null
    return false
  }
  f.target = m
  f.blind = f.scan = 0
  return true
}
export function follow(f, m, p, yaw, pitch, dt) {
  if (!f.target) return false
  const d = m ? Math.hypot(m.x - p.x, m.z - p.z) : Infinity
  if (m !== f.target || !m.hp || m.phase === 'retreat' || d > 9 || p.x < 6.5) {
    f.target = null
    return false
  }
  f.scan -= dt
  if (f.scan <= 0) {
    f.scan = 0.08
    if (clearSight(p, m)) f.blind = 0
    else f.blind += 0.08
  }
  if (f.blind > 0.4) f.target = null
  if (f.blind || d < 0.15) return false
  const delta = Math.atan2(p.x - m.x, p.z - m.z) - yaw
  const s = 1 - Math.exp(-dt * 15)
  f.yaw = yaw + Math.atan2(Math.sin(delta), Math.cos(delta)) * s
  f.pitch =
    pitch +
    (Math.atan2(p.y + 0.23 - ground(m.x, m.z), Math.max(1, d)) - pitch) * s
  return true
}

export const dummy = { x: -1.34, z: -5.44 }
export function nearDummy(p) {
  return Math.hypot(p.x - dummy.x, p.z - dummy.z) < 1.92
}
export function drill(f, p, dt, yaw, guard) {
  if (!f.practice) return ''
  if (!nearDummy(p)) {
    f.practice = 0
    return 'Đã rời sân tập'
  }
  f.practice = Math.max(0, f.practice - dt)
  if (f.practice) return ''
  const angle = Math.atan2(p.x - dummy.x, p.z - dummy.z)
  const result = defend(f, guard && Math.cos(angle - yaw) > 0.42)
  if (result === 'parry') return 'Đỡ hoàn hảo · Q phản công!'
  if (result === 'block') return 'Đã đỡ · Thử đỡ muộn hơn'
  if (result === 'dodge') return 'Né thành công'
  return 'Hướng về hình nộm và đỡ khi thanh đầy'
}
