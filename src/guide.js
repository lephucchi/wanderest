import { solids, contact, stream, bridgeZ } from './physics.js'

// A small grid is built on demand for the assisted walk. The same colliders and
// river limits used for movement define accessible cells.
const side = 181,
  step = 0.24
function cell(x, z) {
  return Math.round((x + 21) / step) + side * Math.round((z + 21) / step)
}
function point(i) {
  return { x: (i % side) * step - 21, z: Math.floor(i / side) * step - 21 }
}
export function clear(x, z) {
  if (x < -20 || x > 20 || z < -12 || z > 18) return false
  if (Math.abs(z - bridgeZ) > 0.48 && Math.abs(x - stream(z)) < 2.15)
    return false
  return !solids.some((o) => contact(x, z, 0.367, o))
}
function line(a, b) {
  const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.085)
  for (let j = 1; j <= n; j++)
    if (!clear(a.x + ((b.x - a.x) * j) / n, a.z + ((b.z - a.z) * j) / n))
      return false
  return true
}
export function route(from, to) {
  if (line(from, to)) return [to]
  const prev = new Int32Array(side * side).fill(-1),
    queue = []
  const start = cell(from.x, from.z)
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const idx = start + i + j * side,
        b = point(idx)
      if (
        clear(b.x, b.z) &&
        (Math.hypot(b.x - from.x, b.z - from.z) < 0.36 || line(from, b))
      ) {
        queue.push(idx)
        prev[idx] = idx
      }
    }
  for (let k = 0; k < queue.length; k++) {
    const at = queue[k],
      a = point(at)
    if (Math.hypot(a.x - to.x, a.z - to.z) < 0.38 && line(a, to)) {
      const result = [to]
      let i = at
      while (prev[i] !== i) {
        const b = point(prev[i])
        if (!line(b, result[0])) result.unshift(point(i))
        i = prev[i]
      }
      if (!line(from, result[0])) result.unshift(point(i))
      return result
    }
    for (const diff of [-1, 1, -side, side]) {
      const next = at + diff
      if (prev[next] !== -1) continue
      const b = point(next)
      prev[next] = at
      if (clear(b.x, b.z)) queue.push(next)
    }
  }
  return []
}
