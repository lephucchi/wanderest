import { engaged, distance } from '../hunt.js'
import { ground, clamp } from '../physics.js'
import { nearDummy } from './target.js'
const $ = (id) => document.getElementById(id)
function line(id, value) {
  const el = $(id)
  if (el.textContent !== value) el.textContent = value
}
function bar(id, value) {
  const el = $(id),
    scale = 'scaleX(' + value + ')'
  if (el.style.transform !== scale) el.style.transform = scale
}
const seconds = (t) => (t ? t.toFixed(1) + 's' : '✓')
export function targetHud(m, focus, cam, point) {
  const el = $('enemy')
  if (
    !m ||
    (!engaged(m) && !focus.target) ||
    (focus.target && focus.blind) ||
    m.away
  ) {
    el.hidden = true
    return
  }
  point.set(m.x, ground(m.x, m.z) + 2.35, m.z).project(cam)
  if (point.z > 1 || point.z < -1 || Math.abs(point.x) > 1.07) {
    el.hidden = true
    return
  }
  el.hidden = false
  el.style.left =
    clamp((0.5 + point.x * 0.5) * innerWidth, 89, innerWidth - 89) + 'px'
  el.style.top =
    clamp(
      (0.5 - point.y * 0.5) * innerHeight - 42,
      innerWidth < 720 ? 98 : 76,
      innerHeight * 0.59,
    ) + 'px'
  line(
    'nameplate',
    (focus.target ? '◆  ' : '') +
      m.label +
      (m.stage === 2 ? ' II' : '') +
      '  ' +
      m.hp +
      '/' +
      m.max,
  )
  bar('enemyLife', m.hp / m.max)
  $('poise').hidden = m.index === 1
  bar('poiseFill', m.phase === 'stagger' ? 0 : m.balance / 4)
}
export function battleHud(m, f, hp, soup, focus, p) {
  const fighting = engaged(m)
  $('battle').hidden = !fighting && !f.practice
  $('quest').hidden = fighting
  $('hunt').hidden = !m || fighting
  $('drill').hidden = !nearDummy(p) || !!f.practice
  $('focus').hidden = !focus.target && (!m || p.x < 6.5 || distance(p, m) > 7)
  line('focus', focus.target ? 'Tab · Thả khóa' : 'Tab · Khóa')
  if (m) line('hunt', 'G · Săn ' + m.label)
  if (!fighting && !f.practice) return false
  const warning = fighting && m.phase === 'wind'
  line(
    'vital',
    f.practice
      ? 'Sân tập · Đỡ khi thanh đầy'
      : Math.ceil(hp) + ' HP  ·  ' + Math.ceil(f.stamina) + ' thể lực',
  )
  let cue = ''
  if (f.practice) cue = 'Chuột phải để đỡ · Q phản công'
  else if (m.away)
    cue = 'Quay lại bờ đông trong ' + (3 - m.away).toFixed(1) + ' s'
  else if (warning)
    cue =
      m.index === 5 && m.timer > 0.42
        ? 'Vòng sáng đang bám theo bạn'
        : 'X né · Đỡ khi thanh đầy'
  else if (f.counter) cue = 'Đỡ hoàn hảo · Q phản công'
  else if (m.phase === 'stagger' && m.open) cue = 'Mất thăng bằng · T đánh mạnh'
  else if (m.open || (m.phase === 'recover' && m.index !== 1))
    cue = 'Sơ hở · Q hoặc T'
  else cue = f.combo === 2 ? 'T · Đòn kết hợp' : m.hint
  line('cue', cue)
  line(
    'skills',
    f.practice
      ? 'Không mất máu khi tập'
      : 'T mạnh ' +
          seconds(f.heavy) +
          '  ·  X né ' +
          seconds(f.dodge) +
          '  ·  V súp ' +
          soup,
  )
  bar('life', hp / 100)
  bar('energy', f.stamina / 100)
  bar(
    'wind',
    f.practice ? 1 - f.practice / 1.6 : warning ? 1 - m.timer / m.wind : 0,
  )
  return fighting
}
