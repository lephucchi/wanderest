import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, readSave } from '../src/progress.js'
import { advance, tend, duration } from '../src/farm.js'
import {
  sparseIndex,
  budget,
  locationName,
  groundIndex,
  walkingHeight,
  lookScale,
} from '../src/scenery.js'

test('walking follows small slopes independently of display refresh rate', () => {
  const simulate = (hz) => {
    let height = 0
    for (let i = 0; i < hz / 6; i++)
      height = walkingHeight(height, 0.22, 1 / hz)
    return height
  }
  assert.ok(Math.abs(simulate(30) - simulate(120)) < 1e-6)
  assert.ok(simulate(60) > 0.19 && simulate(60) < 0.22)
  assert.equal(walkingHeight(0, 2, 1 / 60), 2)
  assert.equal(walkingHeight(0, 0.18, 0), 0.18)
})

test('zooming in slows panning without accelerating wide views', () => {
  assert.equal(lookScale(71), 0.0024)
  assert.equal(lookScale(88), lookScale(71))
  assert.ok(lookScale(28) > 0 && lookScale(28) < lookScale(47))
  assert.ok(lookScale(47) < lookScale(71))
})

test('walkers can leave both varieties unattended without losing fruit or supplies', () => {
  for (const seed of ['early', 'amber']) {
    const { farm, stroll } = fresh()
    assert.ok(stroll)
    tend(farm, 'soil')
    tend(farm, seed)
    advance(farm, 100, stroll)
    assert.equal(farm.age, duration(farm))
    assert.equal(farm.phase, 'ripe')
    assert.ok(tend(farm, 'harvest'))
    assert.equal(farm.harvest, 6)
    assert.equal(tend(farm, 'harvest'), false)
    assert.equal(farm.wood, 5)
  }
})
test('switching pace preserves current water, fence and damage', () => {
  const { farm } = fresh()
  Object.assign(farm, { phase: 'grow', water: 25, fence: 30, loss: 1 })
  advance(farm, 3, true)
  assert.deepEqual(
    [farm.age, farm.water, farm.fence, farm.loss],
    [3, 25, 30, 1],
  )
  advance(farm, 2)
  assert.ok(farm.water < 25 && farm.fence < 30)
  assert.equal(farm.age, 5)
})
test('saved preferences and legacy hunts survive migration', () => {
  assert.equal(readSave('{}').stroll, true)
  assert.equal(readSave('{"stroll":false}').stroll, false)
  assert.equal(readSave('{"east":{"contract":2}}').stroll, false)
  assert.equal(readSave('{"stroll":true,"east":{"contract":2}}').stroll, true)
})
test('sparse buffers preserve whole cards and the source indices', () => {
  const full = Uint16Array.from({ length: 18 }, (_, i) => i)
  assert.deepEqual(
    sparseIndex(full, 6, 2),
    [0, 1, 2, 3, 4, 5, 12, 13, 14, 15, 16, 17],
  )
  assert.equal(full[6], 6)
})
test('automatic quality steps down quickly and recovers slowly', () => {
  assert.equal(budget(0, 1, 12), 0.72)
  assert.equal(budget(0, 0.51, 12), 0.5)
  assert.equal(budget(0, 0.7, 48), 0.7)
  assert.equal(budget(0, 0.96, 60), 1)
  assert.equal(budget(2, 1, 15), 1)
  assert.equal(locationName(fresh()), 'Vườn Hổ Phách')
})
test('light terrain covers the original corners with the same winding', () => {
  const cells = groundIndex(124, 128)
  assert.equal(cells.length, 62 * 64 * 6)
  assert.deepEqual(cells.slice(0, 6), [0, 250, 2, 250, 252, 2])
  assert.equal(Math.max(...cells), 125 * 129 - 1)
})
