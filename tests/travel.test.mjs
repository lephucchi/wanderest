import test from 'node:test'
import assert from 'node:assert/strict'
import { readSave, fresh } from '../src/progress.js'
import {
  discover,
  trails,
  radius,
  trailMask,
  moveVisitor,
  visitPoint,
  elevation,
} from '../src/travel.js'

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

test('each trail keeps three independent notes across saves in any order', () => {
  let saved = readSave('{"farm":{"wood":21}}')
  assert.equal(saved.echoes, 0)
  for (const id of [5, 4]) {
    assert.equal(trailMask(id, saved.echoes), 0)
    assert.equal(discover(id, 0, 3, saved.echoes), undefined)
    for (const i of [2, 0, 1]) {
      const [x, z, name, tone] = trails[id][i]
      assert.ok(Math.hypot(x, z) < radius(id))
      const next = discover(id, x, z, saved.echoes)
      assert.equal(next.name, name)
      assert.equal(next.tone, tone)
      saved.echoes = next.found
      saved.trip = { place: id, x, z }
      saved = readSave(JSON.stringify(saved))
      assert.equal(saved.trip.place, id)
      assert.equal(saved.farm.wood, 21)
      assert.equal(discover(id, x, z, saved.echoes), undefined)
      assert.equal(visitPoint(id, saved.trip).z, z)
    }
    assert.equal(trailMask(id, saved.echoes), 7)
  }
  assert.equal(saved.echoes, 63)
  assert.equal(discover(1, 0, -4, 0), undefined)
  for (const echoes of [-1, 64, 3.5, '7'])
    assert.equal(readSave(JSON.stringify({ echoes })).echoes, 0)
})
test('both trails have a longer walk without moving the village spawn', () => {
  for (const id of [4, 5]) {
    const v = visitPoint(id)
    for (let i = 0; i < 200; i++) moveVisitor(v, id, 0, -4, 0.05)
    assert.ok(Math.abs(v.z + 22) < 0.001)
    assert.equal(v.y, elevation(id, v.x, v.z))
    assert.equal(visitPoint(id, { place: id, x: 0, z: -24 }).z, 3)
  }
})

test('walking slides around the mill and arch supports but through the gate', () => {
  for (const [id, x, z, r] of [
    [4, 6.6, -18.25, 2.36],
    [5, 2.4, -5, 0.79],
    [5, 0, -5, 0],
  ]) {
    const v = visitPoint(id)
    v.x = x
    v.z = z + 3
    for (let i = 0; i < 24; i++) moveVisitor(v, id, 0, -4, 0.05)
    if (r) assert.ok(v.z >= z + r - 1e-6)
    else assert.ok(v.z < z)
  }
})
