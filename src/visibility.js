import * as T from 'three'

// Static batches are already in world space. Keep one draw per material,
// even when the camera sees several disconnected cells.
function partition(position, index) {
  const cells = new Map()
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3()
  const source = index.array
  for (let i = 0; i < source.length; i += 3) {
    a.fromBufferAttribute(position, source[i])
    b.fromBufferAttribute(position, source[i + 1])
    c.fromBufferAttribute(position, source[i + 2])
    const x = Math.floor((a.x + b.x + c.x) / 18)
    const z = Math.floor((a.z + b.z + c.z) / 18)
    const key = x * 65536 + z
    let cell = cells.get(key)
    if (!cell) {
      cell = { bounds: new T.Box3(), indices: [], visible: true }
      cells.set(key, cell)
    }
    // A triangle can extend well beyond its centroid's cell.
    cell.bounds.expandByPoint(a).expandByPoint(b).expandByPoint(c)
    cell.indices.push(source[i], source[i + 1], source[i + 2])
  }
  const groups = [...cells.values()]
  for (const cell of groups) {
    cell.bounds.expandByScalar(0.35) // Wind displacement
    cell.indices = new source.constructor(cell.indices)
  }
  index.setUsage(T.DynamicDrawUsage)
  return { groups, count: source.length }
}

export function staticVisibility(geometries) {
  const cache = new WeakMap()
  const frustum = new T.Frustum(),
    matrix = new T.Matrix4()
  return (camera) => {
    if (camera)
      frustum.setFromProjectionMatrix(
        matrix.multiplyMatrices(
          camera.projectionMatrix,
          camera.matrixWorldInverse,
        ),
      )
    for (const geometry of geometries) {
      // Each detail level has its own index buffer and draw range.
      const { index } = geometry
      let batch = cache.get(index)
      if (!batch) {
        geometry.setDrawRange(0, index.count)
        if (!camera || index.count < 4500) continue
        batch = partition(geometry.attributes.position, index)
        cache.set(index, batch)
      }
      let changed = false
      for (const cell of batch.groups) {
        const visible = !camera || frustum.intersectsBox(cell.bounds)
        if (cell.visible !== visible) changed = true
        cell.visible = visible
      }
      if (changed) {
        batch.count = 0
        for (const cell of batch.groups) {
          if (!cell.visible) continue
          index.array.set(cell.indices, batch.count)
          batch.count += cell.indices.length
        }
        index.clearUpdateRanges()
        if (batch.count) {
          index.addUpdateRange(0, batch.count)
          index.needsUpdate = true
        }
      }
      geometry.setDrawRange(0, batch.count)
    }
    return camera ? frustum : null
  }
}
