import test from 'node:test'
import assert from 'node:assert/strict'
import {
  fighter,
  begin,
  dodge,
  advanceFighter,
  defend,
  reaches,
} from '../src/combat/fighter.js'
import { body, wall, solids } from '../src/physics.js'
test('two quick swings unlock a heavy finisher, impact fires once and cooldown holds', () => {
  const f = fighter()
  for (const heavy of [false, false, true]) {
    const s = begin(f, heavy)
    assert.equal(advanceFighter(f, 0.1, false, 0), undefined)
    assert.equal(advanceFighter(f, 0.34, false, 0), s)
    assert.equal(advanceFighter(f, 0.01, false, 0), undefined)
    assert.equal(s.damage, heavy ? 4 : 1)
  }
  assert.equal(begin(f, true), undefined)
  f.stamina = 4
  assert.equal(begin(f), undefined)
  assert.equal(dodge(f, 1, 0, 0), false)
})
test('guard edge, stamina break and directional dodge have separate windows', () => {
  const f = fighter()
  advanceFighter(f, 0.01, true, 0)
  assert.equal(defend(f, true), 'parry')
  assert.equal(defend(f, true), 'block')
  assert.ok(begin(f).counter)
  advanceFighter(f, 0.5, false, 0)
  assert.ok(dodge(f, 0, 0, 0))
  assert.equal(f.vz, 1)
  assert.equal(defend(f, false), 'dodge')
  advanceFighter(f, 0.3, false, 0)
  assert.equal(dodge(f, 1, 0, 0), false)
  f.stamina = 0
  assert.equal(defend(f, true), '')
})
test('attack rejects vertical separation, wrong pitch and solid walls', () => {
  const p = body(14, -2),
    m = { x: 14, z: -4 }
  assert.ok(reaches(p, m, 0))
  assert.ok(!reaches(p, m, 0, 1.2))
  p.y += 3
  assert.ok(!reaches(p, m, 0))
  p.y -= 3
  wall(14, -3, 2, 0.15, 3)
  try {
    assert.ok(!reaches(p, m, 0))
  } finally {
    solids.pop()
  }
})
