import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, readSave, construct, discover, sites } from '../src/progress.js'
import { route } from '../src/guide.js'
import { readFileSync } from 'node:fs'
test('A break persists after trade and older saves open in the garden', () => {
  const state = fresh()
  delete state.rest
  assert.equal(readSave(JSON.stringify(state)).rest, '')
  state.farm.season = 2
  for (const rest of ['choose', 'stars', 'sunset', '']) {
    state.rest = rest
    assert.deepEqual(readSave(JSON.stringify(state)), state)
  }
  state.rest = 'invalid'
  assert.equal(readSave(JSON.stringify(state)).rest, '')
})
test('House materials are spent once per stage and survive load', () => {
  const state = fresh()
  assert.equal(construct(state), false)
  assert.equal(state.farm.wood, 5)
  state.stone = 6
  state.farm.wood = 9
  assert.ok(construct(state))
  assert.ok(construct(state))
  const save = readSave(JSON.stringify(state))
  assert.ok(construct(save))
  assert.equal(save.home, 3)
  assert.equal(save.stone + save.farm.wood, 0)
  assert.equal(construct(save), false)
})
test('Quest checks order and duplicate rewards after reloading', () => {
  const state = fresh()
  assert.equal(discover(state, 'shrine'), false)
  assert.ok(discover(state, 'tower'))
  state.style.hair = 3
  state.farm.fence = 52
  const save = readSave(JSON.stringify(state))
  assert.equal(save.style.hair, 3)
  assert.equal(save.farm.fence, 52)
  assert.ok(discover(save, 'shrine'))
  assert.ok(discover(save, 'trade'))
  assert.equal(discover(save, 'trade'), false)
  assert.equal(save.farm.gold, 10)
})
test('All expanded landmarks have a route on both sides of the stream', () => {
  for (const a of Object.values(sites))
    for (const b of Object.values(sites)) assert.ok(route(a, b).length)
})
test('Two complete rigs with valid indices, weights and bone hierarchy', () => {
  const { names, models } = JSON.parse(readFileSync('assets/rig.json'))
  assert.equal(names.length, 69)
  const bytes = readFileSync('assets/rig.bin')
  let offset = 0
  for (const { n, count, joints } of models) {
    assert.equal(joints.length, names.length)
    joints.forEach(([p], i) => assert.ok(p < i && p >= -1))
    for (let i = 0; i < n; i++) {
      const at = offset + i * 14
      assert.equal(
        bytes.subarray(at + 10, at + 14).reduce((a, b) => a + b),
        255,
      )
      assert.ok(bytes.subarray(at + 6, at + 10).every((x) => x < names.length))
    }
    offset += 14 * n
    for (let i = 0; i < count; i++)
      assert.ok(bytes.readUInt16LE(offset + i * 2) < n)
    offset += 2 * count
  }
  assert.equal(bytes.length, offset)
})

test('distant An uses complete triangles referencing the existing female rig', () => {
  const { models } = JSON.parse(readFileSync('assets/rig.json'))
  const lod = readFileSync('assets/an-lod.bin')
  assert.ok(lod.length > 0 && lod.length < models[1].count * 2)
  assert.equal(lod.length % 6, 0)
  for (let offset = 0; offset < lod.length; offset += 2)
    assert.ok(lod.readUInt16LE(offset) < models[1].n)
})
