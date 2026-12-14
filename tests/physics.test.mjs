import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import {
  body,
  ground,
  stream,
  contact,
  solids,
  bridgeZ,
  wall,
  trunk,
  integrate,
  steer,
  wheelStep,
  repel,
} from '../src/physics.js'
const dt = 1 / 90
beforeEach(() => (solids.length = 0))
function walk(b, x, z, steps = 90) {
  for (let i = 0; i < steps; i++) {
    steer(b, x, z, dt)
    integrate(b, dt)
  }
}
test('jump reaches expected apex and returns to the slope', () => {
  const b = body(1, -1)
  b.vy = 5.75
  b.grounded = false
  let max = 0
  for (let i = 0; i < 90; i++) {
    integrate(b, dt)
    max = Math.max(max, b.y - ground(1, -1))
  }
  assert.ok(Math.abs(max - 5.75 ** 2 / 36) < 0.04)
  assert.equal(b.grounded, true)
  assert.equal(b.y, ground(1, -1))
})
test('sliding along a wall preserves tangential motion', () => {
  wall(1, 0, 0.1, 12, 3)
  const b = body(0, 0)
  walk(b, 4, 2)
  assert.ok(b.x < 0.601 && b.x > 0.59 && b.z > 1.8)
})
test('rotated walls reject intrusion including their interior', () => {
  wall(0, 0, 3, 0.5, 2, 0.44)
  for (const x of [-1.25, 0, 0.7, 1.54]) {
    const b = body(x, 0)
    integrate(b, dt)
    assert.ok(!contact(b.x, b.z, b.r - 1e-5, solids[0]))
  }
})
test('a circular trunk resolves an exact centre overlap', () => {
  trunk(0, 0, 0.3)
  const b = body(0, 0)
  integrate(b, dt)
  assert.ok(Math.hypot(b.x, b.z) > 0.649)
})
test('bridge deck crosses water in both directions and has rails', () => {
  for (const k of [-1, 1]) wall(6.11, bridgeZ + k * 0.9, 4.23, 0.16, 1.8)
  const b = body(3, bridgeZ)
  walk(b, 4, 0, 75)
  assert.ok(b.x > 5.8 && Math.abs(b.y - 0.255) < 1e-6)
  walk(b, 0, 4, 30)
  assert.ok(Math.abs(b.z - bridgeZ) < 0.52)
  walk(b, 4, 0)
  assert.ok(b.x > 9.2)
  walk(b, -4, 0, 172)
  assert.ok(b.x < 3.15)
})
test('river bank stops walking and jumping outside the bridge', () => {
  const b = body(4, 1)
  b.vy = 5.75
  b.grounded = false
  walk(b, 4, 0, 140)
  assert.ok(b.x <= stream(1) - 1.77 - b.r + 0.001)
})
test('shield only repels nearby spirits and redirects incoming velocity', () => {
  const player = body(0, 0),
    blob = body(0, -2)
  blob.vz = 3
  assert.equal(repel(blob, player), false)
  blob.z = -1.4
  assert.ok(repel(blob, player) && blob.vz < 0 && blob.vy > 0)
})
test('wheel reaches a terminal speed then coasts to a stop', () => {
  const w = { speed: 0, angle: 0 }
  for (let i = 0; i < 1800; i++) wheelStep(w, dt, 0.41)
  assert.ok(w.speed > 0.4 && w.speed < 0.5)
  for (let i = 0; i < 1800; i++) wheelStep(w, dt, 0)
  assert.ok(w.speed < 0.001)
})

import { movement } from '../src/physics.js'
test('movement rotates with the camera without extra diagonal speed', () => {
  const diagonal = movement(1, -1, 0.84)
  assert.ok(Math.abs(Math.hypot(diagonal.dx, diagonal.dz) - 3.56) < 1e-6)
  const forward = movement(0, -1, Math.PI / 2)
  assert.ok(forward.dx < -3.55 && Math.abs(forward.dz) < 1e-6)
})
test('block overrides sprint, work prevents motion, stick input is proportional', () => {
  assert.equal(movement(1, 0, 0, { sprint: true }).dx, 5.65)
  assert.equal(movement(1, 0, 0, { sprint: true, blocking: true }).dx, 2.32)
  assert.equal(
    movement(1, 0, 0, { sprint: true, blocking: true, working: true }).dx,
    0,
  )
  assert.equal(movement(0.5, 0, 0).dx, 1.78)
})
