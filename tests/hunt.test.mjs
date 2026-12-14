import test from 'node:test'
import assert from 'node:assert/strict'
import { body } from '../src/physics.js'
import { spawn, attack, tick, reward } from '../src/hunt.js'
import { fresh, readSave } from '../src/progress.js'
test('The mill quest remains accessible without engaging the hunt', () => {
  const p = body(9.31, -2.38),
    m = spawn(0)
  tick(m, p, 0.01, false, 0)
  assert.equal(m.phase, 'idle')
  tick(m, p, 0.01, false, 0, true)
  assert.equal(m.phase, 'chase')
})

test('Chase stops at the bridge. Attacks require facing and range', () => {
  const m = spawn(0),
    p = body(14, -2.5)
  assert.equal(attack(m, p, Math.PI), 0)
  assert.equal(attack(m, p, 0), 1)
  tick(m, p, 0.01, false, 0)
  assert.equal(m.phase, 'wind')
  p.x = 6
  tick(m, p, 0.01, false, 0)
  assert.deepEqual(m, spawn(0))
  assert.equal(attack(m, p, 0), 0)
})
test('A warning locks the impact point. Moving, jumping or facing the blow with guard avoids damage', () => {
  for (const choice of ['step', 'jump', 'guard', 'wrong', 'none']) {
    const m = spawn(0),
      p = body(14, -2.5)
    tick(m, p, 0.01, false, 0)
    if (choice === 'step') p.x += 2
    if (choice === 'jump') p.y += 0.8
    const result = tick(
      m,
      p,
      1,
      choice === 'guard' || choice === 'wrong',
      choice === 'wrong' ? Math.PI : 0,
    )
    assert.equal(
      result,
      choice === 'guard' ? -1 : ['wrong', 'none'].includes(choice) ? 24 : 0,
    )
    assert.equal(tick(m, p, 0.1, false, 0), 0)
  }
})
test('The boss only opens after a successful defense, with a limited counter window', () => {
  const m = spawn(1),
    p = body(15, 6.6)
  tick(m, p, 0.01, false, 0)
  assert.equal(attack(m, p, 0), 0)
  assert.equal(tick(m, p, 1.1, false, 0), 36)
  assert.equal(attack(m, p, 0), 0)
  tick(m, p, 1.4, false, 0)
  assert.equal(tick(m, p, 1.1, true, 0), -1)
  assert.equal(attack(m, p, 0), 2)
  tick(m, p, 1.4, false, 0)
  assert.equal(attack(m, p, 0), 0)
})
test('Rewards persist once per encounter and old saves start with the first hunt', () => {
  const state = fresh()
  for (const i of [0, 1]) {
    const m = spawn(i)
    assert.equal(reward(state, m), false)
    m.hp = 0
    assert.ok(reward(state, m))
    assert.equal(reward(state, m), false)
  }
  const saved = readSave(JSON.stringify(state))
  assert.equal(saved.hunt, 2)
  assert.equal(spawn(saved.hunt), null)
  assert.equal(saved.farm.gold, 20)
  assert.equal(saved.stone, 6)
  assert.equal(readSave('{}').hunt, 0)
})
