import test from 'node:test'
import assert from 'node:assert/strict'
import { readSave, fresh } from '../src/progress.js'
import { moveVisitor, visitPoint, elevation } from '../src/travel.js'

test('new and legacy strolling visitors can head straight to the peaks', () => {
  assert.equal(fresh().trip.place, 1)
  const old = readSave('{"x":4,"z":-3,"farm":{"wood":17}}')
  assert.deepEqual(
    [old.trip.place, old.x, old.z, old.farm.wood],
    [1, 4, -3, 17],
  )
  assert.equal(readSave('{"stroll":false}').trip.place, 0)
  assert.equal(readSave('{"trip":{"place":8}}').trip.place, 0)
})
test('walking 360 degrees stays within safe terrain and does not move the village player', () => {
  for (const place of [1, 2, 3]) {
    const state = fresh()
    const visitor = visitPoint(place)
    for (let i = 0; i < 1800; i++) {
      moveVisitor(
        visitor,
        place,
        Math.sin(i * 0.003) * 5,
        Math.cos(i * 0.003) * 5,
        0.05,
      )
      assert.ok(Math.hypot(visitor.x, visitor.z) < 11.801)
      assert.equal(visitor.y, elevation(place, visitor.x, visitor.z))
    }
    state.trip = { place, x: visitor.x, z: visitor.z, yaw: 0.84, pitch: -0.38 }
    const save = readSave(JSON.stringify(state))
    const restored = visitPoint(place, save.trip)
    assert.deepEqual(
      [restored.x, restored.z, restored.yaw, restored.pitch],
      [visitor.x, visitor.z, 0.84, -0.38],
    )
    assert.equal(save.x, -0.36)
    assert.equal(save.z, 3.85)
  }
})
test('bad coordinates and different destinations restart at a valid viewpoint', () => {
  for (const bad of [
    { place: 2, x: 98, z: -2 },
    { place: 2, x: NaN, z: 2 },
    { place: 3, x: 2, z: 2 },
  ])
    assert.deepEqual(visitPoint(2, bad), visitPoint(2))
})
