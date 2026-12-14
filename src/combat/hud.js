import { engaged } from '../hunt.js'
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
export function battleHud(m, f, hp, soup) {
  const fighting = engaged(m)
  $('battle').hidden = !fighting
  $('hunt').hidden = !m || fighting
  if (m) line('hunt', 'G · Săn ' + m.label)
  if (!fighting) return false
  const warning = m.phase === 'wind'
  line(
    'vital',
    m.label +
      (m.stage === 2 ? '  II' : '') +
      '  ' +
      m.hp +
      '/' +
      m.max +
      '   ·   Bạn ' +
      Math.ceil(hp) +
      ' HP',
  )
  line(
    'cue',
    warning
      ? m.index === 5 && m.timer > 0.42
        ? 'Vòng sáng đang bám theo bạn'
        : 'X né · Chuột phải đỡ khi thanh đầy'
      : f.counter
        ? 'Đỡ hoàn hảo · Q phản công'
        : m.open || (m.phase === 'recover' && m.index !== 1)
          ? 'Sơ hở · Q hoặc T'
          : f.combo === 2
            ? 'T · Đòn kết hợp'
            : m.hint,
  )
  line(
    'skills',
    'Thể lực ' +
      Math.ceil(f.stamina) +
      '  ·  T mạnh ' +
      seconds(f.heavy) +
      '  ·  X né ' +
      seconds(f.dodge) +
      '  ·  V súp ' +
      soup,
  )
  bar('life', hp / 100)
  bar('energy', f.stamina / 100)
  bar('wind', warning ? 1 - m.timer / m.wind : 0)
  return true
}
