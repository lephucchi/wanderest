import test from 'node:test'
import assert from 'node:assert/strict'
import { launch, row, lakeId } from '../src/rowing.js'
import {
  onLand,
  changeDeck,
  nearPier,
  walkIsland,
  surfaceY,
  pier,
  island,
} from '../src/islet.js'
import { readSave } from '../src/progress.js'

test('approach the dock by heading, get out, visit the hill and return', () => {
  for (const hz of [15, 30, 60]) {
    const v = launch()
    assert.equal(changeDeck(v), false)
    v.heading = Math.atan2(v.x - pier.x, v.z - pier.z)
    for (let i = 0; i < 4.8 * hz; i++) row(v, 1, 0, 1 / hz)
    assert.ok(nearPier(v))
    assert.ok(changeDeck(v))
    assert.ok(v.ashore && v.grounded)
    for (let i = 0; i < 3 * hz; i++) walkIsland(v, 2.1, -2.8, 1 / hz)
    assert.ok(Math.hypot(v.x - island.x, v.z - island.z) < 2)
    assert.ok(v.y > 1.2)
    assert.equal(changeDeck(v), false)
    const restored = launch(
      readSave(JSON.stringify({ trip: { ...v, place: lakeId } })).trip,
    )
    assert.equal(restored.ashore, true)
    assert.equal(restored.y, surfaceY(restored.x, restored.z))
    for (let i = 0; i < 3 * hz; i++) walkIsland(restored, -2.1, 2.8, 1 / hz)
    assert.ok(changeDeck(restored))
    assert.equal(restored.ashore, false)
    assert.equal(restored.anchored, false)
    const z = restored.z
    row(restored, 1, 0, 0.1)
    assert.ok(restored.z > z)
  }
})
test('walking cannot leave the island and rowing cannot cross it', () => {
  const v = launch({ place: lakeId, x: 3, z: -6 })
  assert.ok(changeDeck(v))
  for (let i = 0; i < 3000; i++) {
    walkIsland(v, Math.sin(i * 0.022) * 6, Math.cos(i * 0.022) * 6, 0.05)
    assert.ok(onLand(v.x, v.z))
  }
  const boat = launch({ place: lakeId, x: 9, z: -15, ashore: false })
  for (let i = 0; i < 2000; i++) {
    row(boat, 1, Math.cos(i * 0.01), 0.05)
    assert.ok(Math.hypot(boat.x - island.x, boat.z - island.z) >= 9.2999)
  }
})
test('weather and landing are compatible with old or invalid saves', () => {
  const old = readSave('{"trip":{"place":6,"x":1,"z":9}}')
  assert.equal(old.dawn || old.rain || old.trip.ashore, false)
  const fresh = readSave(
    '{"dawn":true,"rain":true,"trip":{"place":6,"ashore":true,"x":1,"z":10}}',
  )
  assert.ok(fresh.dawn && fresh.rain)
  assert.equal(launch(fresh.trip).ashore, false)
})
