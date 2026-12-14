import * as T from 'three'

const normalSlack = 0.032,
  planeSlack = 0.16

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
    // 3 m cells in world space. Split treetops from the ground as well.
    const x = Math.floor((a.x + b.x + c.x) / 9)
    const z = Math.floor((a.z + b.z + c.z) / 9)
    const y = Math.floor((a.y + b.y + c.y) / 12)
    const key = (x * 1024 + z) * 1024 + y
    let cell = cells.get(key)
    if (!cell) {
      cell = { bounds: new T.Box3(), indices: [], visible: true, offset: -1 }
      cells.set(key, cell)
    }
    // A triangle can extend well beyond its centroid's cell.
    cell.bounds.expandByPoint(a).expandByPoint(b).expandByPoint(c)
    cell.indices.push(source[i], source[i + 1], source[i + 2])
  }
  const groups = [...cells.values()]
  for (const cell of groups) {
    cell.bounds.expandByScalar(0.35) // Wind displacement
    // Bound the change of signed distance for any point in this cell
    // when reusing the broad phase during a small camera turn.
    const { min, max } = cell.bounds
    const radius = Math.hypot(
      Math.max(Math.abs(min.x), Math.abs(max.x)),
      Math.max(Math.abs(min.y), Math.abs(max.y)),
      Math.max(Math.abs(min.z), Math.abs(max.z)),
    )
    cell.bounds.expandByScalar(radius * normalSlack + planeSlack)
    cell.indices = new source.constructor(cell.indices)
  }
  index.setUsage(T.DynamicDrawUsage)
  return { groups, count: source.length }
}

export function staticVisibility(geometries) {
  const cache = new WeakMap()
  const frustum = new T.Frustum(),
    wide = new T.Frustum(),
    matrix = new T.Matrix4(),
    previous = new T.Matrix4()
  let lastCamera = false,
    revision = 0
  return (camera) => {
    if (camera)
      matrix.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      )
    const moved =
      !!camera !== lastCamera || (!!camera && !matrix.equals(previous))
    if (moved) {
      if (camera) frustum.setFromProjectionMatrix(previous.copy(matrix))
      if (
        !camera ||
        !revision ||
        frustum.planes.some(
          (plane, i) =>
            Math.abs(plane.constant - wide.planes[i].constant) > planeSlack ||
            plane.normal.distanceToSquared(wide.planes[i].normal) >
              normalSlack ** 2,
        ) ||
        !lastCamera
      ) {
        revision++
        if (camera) wide.copy(frustum)
      }
      lastCamera = !!camera
    }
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
      // A different LOD may have been active during the last camera move.
      if (batch.revision === revision) {
        geometry.setDrawRange(0, batch.count)
        continue
      }
      batch.revision = revision
      let changed = false
      for (const cell of batch.groups) {
        const visible = !camera || wide.intersectsBox(cell.bounds)
        if (cell.visible !== visible) changed = true
        cell.visible = visible
      }
      if (changed) {
        batch.count = 0
        let start = Infinity,
          end = 0
        for (const cell of batch.groups) {
          if (!cell.visible) {
            cell.offset = -1
            continue
          }
          if (cell.offset !== batch.count) {
            cell.offset = batch.count
            index.array.set(cell.indices, batch.count)
            start = Math.min(start, batch.count)
            end = batch.count + cell.indices.length
          }
          batch.count += cell.indices.length
        }
        if (end > start) {
          // A mesh may be culled by its parent for many frames. Coalesce any
          // still-pending upload instead of discarding it on a second change.
          for (const range of index.updateRanges) {
            start = Math.min(start, range.start)
            end = Math.max(end, range.start + range.count)
          }
          index.clearUpdateRanges()
          index.addUpdateRange(start, end - start)
          index.needsUpdate = true
        }
      }
      geometry.setDrawRange(0, batch.count)
    }
    return camera ? frustum : null
  }
}
