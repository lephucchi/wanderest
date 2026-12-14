import test from 'node:test'
import assert from 'node:assert/strict'
import { launch, row, lakeId, anchor, shore } from '../src/rowing.js'
import { readSave } from '../src/progress.js'

function simulate(hz, seconds, forward, helm, v = launch()) {
  for (let i = 0; i < hz * seconds; i++) row(v, forward, helm, 1 / hz)
  return v
}
test('10–120 Hz steps follow the same turn and free drift', () => {
  const ref = simulate(120, 4, 1, 0.4)
  for (const hz of [10, 30, 60]) {
    const v = simulate(hz, 4, 1, 0.4)
    assert.ok(Math.hypot(v.x - ref.x, v.z - ref.z) < 0.065)
    assert.ok(v.heading < 0 && v.x > 0)
  }
  const v = simulate(30, 2, 1, 0)
  const z = v.z
  simulate(30, 5, 0, 0, v)
  assert.ok(v.z < z)
  assert.ok(Math.hypot(v.vx, v.vz) < 0.29)
  const back = simulate(30, 2, -1, 0)
  assert.ok(back.z > 12)
})
test('anchor holds position and orientation until released, reduced motion suppresses idle current', () => {
  const v = simulate(30, 2, 1, 1)
  anchor(v)
  const paused = { ...v }
  simulate(30, 5, 1, 1, v)
  assert.deepEqual(v, paused)
  anchor(v)
  row(v, 0, 0, 0.1, true)
  assert.equal(v.x, paused.x)
  row(v, 0, 0, 0.1)
  assert.notEqual(v.x, paused.x)
})
test('shore stops outward motion without trapping reverse strokes', () => {
  const v = simulate(30, 18, 1, 0)
  assert.ok(Math.abs(Math.hypot(v.x, v.z) - shore) < 1e-6)
  simulate(30, 2, -1, 0, v)
  assert.ok(Math.hypot(v.x, v.z) < shore - 2)
})
test('lake reload restores the boat, independent of the village and note progress', () => {
  const saved = readSave(
    JSON.stringify({
      x: 5,
      z: 2,
      echoes: 35,
      trip: {
        place: lakeId,
        x: 8,
        z: -5,
        yaw: 0.2,
        pitch: 0.35,
        heading: 0.58,
        anchored: true,
      },
    }),
  )
  const v = launch(saved.trip)
  assert.deepEqual(
    [v.x, v.z, v.anchored, saved.x, saved.z, saved.echoes],
    [8, -5, true, 5, 2, 35],
  )
  assert.ok(Math.abs(v.heading - 0.58) < 1e-9)
  assert.equal(launch(readSave('{"trip":{"place":6}}').trip).anchored, false)
  for (const trip of [
    { place: 1, x: 2, z: 3 },
    { place: 6, x: 99, z: 0 },
    { place: 6, x: NaN, z: 0 },
  ])
    assert.deepEqual(launch(trip), launch())
})
