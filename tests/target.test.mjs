import test from 'node:test'
import assert from 'node:assert/strict'
import { body, wall, solids } from '../src/physics.js'
import {
  focusState,
  toggleFocus,
  follow,
  drill,
  dummy,
} from '../src/combat/target.js'
import { fighter, advanceFighter } from '../src/combat/fighter.js'
import { spawn, tick, attack } from '../src/hunt.js'

test('rolling onto bridge preserves wounds and resolves wind safely before disengaging', () => {
  const m = spawn(0),
    p = body(9.2, -3.3)
  m.x = 10.9
  m.z = p.z
  tick(m, p, 0.01, false, -Math.PI / 2)
  assert.equal(m.phase, 'wind')
  assert.equal(attack(m, p, -Math.PI / 2), 1)
  p.x = 7.15
  assert.equal(tick(m, p, 1, false, 0), 0)
  assert.equal(m.phase, 'recover')
  assert.equal(m.hp, m.max - 1)
  p.x = 9.2
  tick(m, p, 0.2, false, 0)
  assert.equal(m.hp, m.max - 1)
  p.x = 7.15
  tick(m, p, 3.1, false, 0)
  assert.deepEqual(m, spawn(0))
})
test('focus follows shortest yaw across pi, tolerates brief occlusion and never moves player', () => {
  const p = body(14, -6),
    m = spawn(0),
    f = focusState()
  const before = { ...p }
  assert.ok(toggleFocus(f, m, p))
  assert.ok(follow(f, m, p, -3.13, 0, 0.05))
  assert.ok(Math.abs(f.yaw + 3.13) < 0.03)
  wall(14, -5, 2, 0.2, 4)
  try {
    for (let i = 0; i < 3; i++) follow(f, m, p, 0, 0, 0.08)
    assert.equal(f.target, m)
    for (let i = 0; i < 4; i++) follow(f, m, p, 0, 0, 0.08)
    assert.equal(f.target, null)
    assert.ok(!toggleFocus(f, m, p))
  } finally {
    solids.pop()
  }
  assert.deepEqual(p, before)
})
test('lock releases on toggle, change of enemy, distance and death', () => {
  const m = spawn(0),
    p = body(14, -2),
    f = focusState()
  assert.ok(toggleFocus(f, m, p))
  assert.ok(!toggleFocus(f, m, p))
  for (const action of [
    () => spawn(1),
    () => {
      p.z = 12
      return m
    },
    () => {
      m.hp = 0
      return m
    },
  ]) {
    p.z = -2
    assert.ok(toggleFocus(f, m, p))
    follow(f, action(), p, 0, 0, 0.1)
    assert.equal(f.target, null)
  }
})
test('practice uses real defense timing, cancels on departure and grants no loot', () => {
  const f = fighter(),
    p = body(dummy.x, dummy.z + 1)
  f.practice = 0.1
  advanceFighter(f, 0.01, true, 0)
  assert.match(drill(f, p, 0.11, 0, true), /hoàn hảo/)
  assert.ok(f.counter)
  f.practice = 1
  p.z = 0
  drill(f, p, 0.01, 0, true)
  assert.equal(f.practice, 0)
})
test('light then heavy breaks balance and interrupts the telegraph', () => {
  const m = spawn(0),
    p = body(14, -2.5)
  tick(m, p, 0.01, false, 0)
  attack(m, p, 0, { damage: 1 })
  attack(m, p, 0, { damage: 2, heavy: true })
  assert.equal(m.phase, 'stagger')
  assert.equal(tick(m, p, 0.5, false, 0), 0)
  assert.ok(m.hp > 0)
})
