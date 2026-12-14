import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh, readSave, construct } from '../src/progress.js'
import { craft, eat, inspectSite } from '../src/adventure/east.js'
import { encounter, reward } from '../src/hunt.js'
test('missing and malformed east saves default without losing original hunt', () => {
  for (const east of [
    null,
    undefined,
    { contract: 1, wins: -2, xp: 99, shards: 1.3, soup: '3' },
  ]) {
    const s = readSave(JSON.stringify({ hunt: 2, east }))
    assert.equal(s.hunt, 2)
    assert.deepEqual(s.east, fresh().east)
  }
})
test('clues and both chests persist without duplicate loot', () => {
  let s = fresh()
  inspectSite(s, 'cave', 3)
  assert.equal(s.east.opened, 0)
  inspectSite(s, 'arch')
  inspectSite(s, 'grove')
  inspectSite(s, 'cave', 2)
  assert.equal(s.east.opened, 0)
  inspectSite(s, 'cave', 3)
  inspectSite(s, 'cache')
  s = readSave(JSON.stringify(s))
  inspectSite(s, 'cave', 3)
  inspectSite(s, 'cache')
  assert.equal(s.east.soup, 2)
  assert.equal(s.farm.wood, 11)
})
test('optional hunt does not advance story, grants materials once and supports building', () => {
  const s = fresh(),
    m = encounter(3)
  s.east.contract = 3
  m.hp = 0
  assert.ok(reward(s, m))
  assert.equal(reward(readSave(JSON.stringify(s)), m), false)
  assert.equal(s.hunt, 0)
  craft(s, 'stone')
  assert.ok(construct(s))
  assert.equal(s.east.shards, 0)
})
test('cooking reserves the last pumpkin for trading, healing never wastes food', () => {
  const s = fresh()
  Object.assign(s.farm, { phase: 'trade', harvest: 2 })
  craft(s, 'soup')
  craft(s, 'soup')
  assert.equal(s.farm.harvest, 1)
  assert.equal(eat(s.east, 100), 100)
  assert.equal(eat(s.east, 41), 83)
  assert.equal(eat(s.east, 41), 41)
})
