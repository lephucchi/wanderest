import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { staticVisibility } from '../src/visibility.js'

function setup() {
  const camera = new T.PerspectiveCamera(60, 1, 0.1, 100)
  camera.updateMatrixWorld()
  const geometry = new T.BufferGeometry()
  geometry.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [
        -1, 0, -6, 1, 0, -6, 0, 1, -6, -1, 0, 6, 1, 0, 6, 0, 1, 6, 0, 0, -3, 50,
        0, -3, 50, 1, -3,
      ],
      3,
    ),
  )
  geometry.setIndex(Array.from({ length: 4500 }, (_, i) => i % 9))
  return { geometry, camera, update: staticVisibility([geometry]) }
}

test('culling keeps crossing triangles and skips unchanged uploads', () => {
  const { geometry, camera, update } = setup()
  update(camera)
  assert.equal(geometry.drawRange.count, 3000)
  assert.deepEqual(
    [...new Set(geometry.index.array.slice(0, 3000))],
    [0, 1, 2, 6, 7, 8],
  )
  const version = geometry.index.version
  update(camera)
  assert.equal(geometry.index.version, version)
  camera.rotation.y = Math.PI
  camera.updateMatrixWorld()
  update(camera)
  assert.equal(geometry.drawRange.count, 1500)
  assert.equal(geometry.index.getX(0), 3)
  update(null)
  assert.equal(geometry.drawRange.count, 4500)
  assert.equal(new Set(geometry.index.array).size, 9)
})

test('switching detail levels restores the right draw range', () => {
  const { geometry, camera, update } = setup()
  const full = geometry.index
  update(camera)
  geometry.setIndex([0, 1, 2])
  update(camera)
  assert.equal(geometry.drawRange.count, 3)
  geometry.setIndex(full)
  update(camera)
  assert.equal(geometry.drawRange.count, 3000)
})

test('a dormant detail level follows the camera when reactivated', () => {
  const { geometry, camera, update } = setup()
  const original = geometry.index
  update(camera)
  geometry.setIndex([0, 1, 2])
  camera.rotation.y = Math.PI
  camera.updateMatrixWorld()
  update(camera)
  geometry.setIndex(original)
  update(camera)
  assert.equal(geometry.drawRange.count, 1500)
  assert.equal(original.getX(0), 3)
  update(null)
  assert.equal(geometry.drawRange.count, 4500)
  update(camera)
  assert.equal(geometry.drawRange.count, 1500)
})

test('partial uploads match a full rebuild across turns and skipped draws', () => {
  const { geometry, camera, update } = setup()
  const gpu = geometry.index.array.slice()
  for (let i = 0; i < 48; i++) {
    camera.rotation.y = (i * Math.PI) / 12
    camera.updateMatrixWorld()
    update(i === 23 ? null : camera)
    if (i % 3 === 0) continue
    const { index, drawRange } = geometry
    for (const { start, count } of index.updateRanges)
      gpu.set(index.array.subarray(start, start + count), start)
    index.clearUpdateRanges()
    assert.deepEqual(
      gpu.subarray(0, drawRange.count),
      index.array.subarray(0, drawRange.count),
    )
  }
})

test('small turns reuse static indices but return an exact frustum for actors', () => {
  const { geometry, camera, update } = setup()
  update(camera)
  const version = geometry.index.version
  const actor = new T.Vector3(3.48, 0, -6)
  assert.equal(update(camera).containsPoint(actor), false)
  camera.rotation.y = -0.02
  camera.updateMatrixWorld()
  assert.equal(update(camera).containsPoint(actor), true)
  assert.equal(geometry.index.version, version)
  update(null)
  assert.equal(geometry.drawRange.count, 4500)
  update(camera)
  assert.equal(geometry.drawRange.count, 3000)
})
