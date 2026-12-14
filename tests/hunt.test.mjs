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

import { encounter, dens } from '../src/hunt.js'
import { fighter, advanceFighter } from '../src/combat/fighter.js'
test('optional contracts have reachable attacks and finite recovery', () => {
  for (let i = 2; i < dens.length; i++) {
    const m = encounter(i),
      p = body(m.x, m.z + 1.6)
    tick(m, p, 0.01, false, 0)
    assert.equal(m.phase, 'wind')
    assert.ok(tick(m, p, 1.2, false, 0) > 0)
    assert.equal(m.phase, 'recover')
  }
})
test('boss seals again at half health and faster wind still permits a perfect parry', () => {
  const m = spawn(1),
    p = body(15, 6.4),
    f = fighter()
  m.open = true
  attack(m, p, 0, { damage: 5 })
  assert.equal(m.stage, 2)
  assert.equal(attack(m, p, 0), 0)
  tick(m, p, 0.7, false, 0)
  assert.ok(m.wind < 1)
  advanceFighter(f, 0.01, true, 0)
  assert.equal(tick(m, p, 0.8, true, 0, true, f), -2)
  assert.ok(f.counter)
  assert.equal(m.phase, 'stagger')
})
test('patrol hears running behind, investigates, leashes and cannot revive after death', () => {
  const m = spawn(0),
    p = body(19, -4)
  tick(m, p, 2, false, 0)
  assert.equal(m.phase, 'patrol')
  m.heading = -Math.PI / 2
  p.x = 16.9
  p.vx = 5
  tick(m, p, 0.02, false, 0)
  assert.equal(m.phase, 'investigate')
  m.x = 16
  p.z = 9
  tick(m, p, 0.02, false, 0)
  assert.equal(m.phase, 'retreat')
  tick(m, p, 1, false, 0)
  assert.equal(m.phase, 'idle')
  const q = body(14, -2.5)
  attack(m, q, 0, { damage: 8 })
  tick(m, q, 2, false, 0)
  assert.equal(m.phase, 'death')
})

test('stationary light spam cannot break root armor, both stages are beatable with defense', () => {
  const m = spawn(1),
    p = body(15, 6.6)
  for (let j = 0; j < 450; j++) {
    tick(m, p, 1 / 90, false, 0)
    if (j % 40 === 0) assert.equal(attack(m, p, 0, { damage: 1 }), 0)
  }
  assert.equal(m.hp, m.max)
  for (let j = 0; j < 1200 && m.hp; j++) {
    tick(m, p, 1 / 90, true, 0)
    if (m.open && j % 60 === 0) attack(m, p, 0, { heavy: true, damage: 2 })
  }
  assert.equal(m.stage, 2)
  assert.equal(m.phase, 'death')
})
test('a lantern tracks early movement then commits to the marked floor', () => {
  const m = encounter(5),
    p = body(m.x, m.z + 1.5)
  tick(m, p, 0.01, false, 0)
  p.x += 0.8
  tick(m, p, 0.5, false, 0)
  assert.equal(m.targetX, p.x)
  tick(m, p, 0.3, false, 0)
  p.x += 2
  assert.equal(tick(m, p, 0.35, false, 0), 0)
  assert.ok(m.open)
})
test('bell shell resists light attacks, ash moth retreats and thorn circles', () => {
  const crab = encounter(3),
    p = body(crab.x, crab.z + 1.5)
  assert.equal(attack(crab, p, 0), 0)
  assert.equal(attack(crab, p, 0, { heavy: true, damage: 2 }), 2)
  const moth = encounter(2),
    z = moth.z
  tick(moth, body(moth.x, z + 1), 0.1, false, 0)
  assert.ok(moth.z < z)
  const thorn = encounter(4),
    x = thorn.x
  tick(thorn, body(x - 2.7, thorn.z), 0.1, false, 0)
  assert.notEqual(thorn.z, dens[4].z)
})
test('distant idle AI sleeps and a solid interrupts line of sight', async () => {
  const { wall, solids } = await import('../src/physics.js')
  const m = spawn(0)
  tick(m, body(19, 14), 0.1, false, 0)
  assert.equal(m.timer, 0)
  wall(14, -3, 2, 0.24, 3)
  try {
    const p = body(14, -2.4)
    tick(m, p, 0.01, false, 0)
    assert.equal(m.phase, 'idle')
    assert.equal(attack(m, p, 0), 0)
  } finally {
    solids.pop()
  }
})
