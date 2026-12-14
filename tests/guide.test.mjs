import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { clear, route } from '../src/guide.js'
import { bridgeZ, solids, stream, wall, trunk } from '../src/physics.js'
beforeEach(() => {
  solids.length = 0
})
function verify(start, end) {
  const path = route(start, end)
  assert.deepEqual(path.at(-1), end)
  let p = start
  for (const q of path) {
    for (let i = 0; i <= 100; i++) {
      const x = p.x + ((q.x - p.x) * i) / 100,
        z = p.z + ((q.z - p.z) * i) / 100
      assert.ok(clear(x, z), 'obstacle at ' + x + ' / ' + z)
      if (Math.abs(x - stream(z)) < 2.12)
        assert.ok(Math.abs(z - bridgeZ) < 0.56)
    }
    p = q
  }
  return path
}
test('Từ luống bí đi thẳng tới điểm trò chuyện với An', () => {
  wall(2.02, 1.32, 3.14, 2.76)
  trunk(-2.35, -1.5, 0.37)
  assert.equal(verify({ x: -0.36, z: 3.85 }, { x: -1.14, z: -0.24 }).length, 1)
})
test('Dẫn đường từ bờ bên kia đi qua cầu và vòng qua luống bí', () => {
  wall(2.02, 1.32, 3.14, 2.76)
  assert.ok(verify({ x: 10.7, z: 1.8 }, { x: -0.25, z: 3.18 }).length > 1)
})
test('Đích nằm trong vật cản không được chọn', () => {
  wall(-2, 1, 2, 2)
  assert.deepEqual(route({ x: 1, z: 3 }, { x: -2, z: 1 }), [])
})
