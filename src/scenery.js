// Keep complete blades, flowers and leaf cards when thinning a batch.
export function sparseIndex(indices, unit, stride) {
  const result = []
  for (let i = 0; i < indices.length; i += unit * stride)
    for (let j = 0; j < unit; j++) result.push(indices[i + j])
  return result
}

export function budget(mode, scale, fps) {
  if (mode !== 0) return 1
  if (fps < 24) return Math.max(0.5, scale * 0.72)
  if (fps < 42) return Math.max(0.5, scale * 0.88)
  if (fps > 56) return Math.min(1, scale + 0.04)
  return scale
}

// Match the angular travel of a pixel at the centre of a zoomed lens.
export function lookScale(fov) {
  return (
    0.0024 *
    Math.min(
      1,
      Math.tan((fov * Math.PI) / 360) / Math.tan((71 * Math.PI) / 360),
    )
  )
}

export function walkingHeight(previous, y, dt) {
  if (!dt || Math.abs(y - previous) > 0.35) return y
  return previous + (y - previous) * -Math.expm1(-dt * 14)
}

export function locationName({ x, z }) {
  if (x > 9) return z > 6 ? 'Đền Bình Minh' : 'Bờ đông'
  if (x > 3 && Math.abs(z + 3.33) < 1.3) return 'Cầu gỗ'
  if (x > 2.3 && z < -2) return 'Guồng nước'
  if (x < -9) return z < -4 ? 'Tháp Gió' : 'Đồi Mộc'
  if (z < -3) return 'Đường lên thành'
  if (x < -3) return 'Đồng lúa'
  return 'Vườn Hổ Phách'
}

// Reuse the existing vertex data, UVs and winding at half grid density.
export function groundIndex(cols, rows) {
  const indices = []
  for (let y = 0; y < rows; y += 2) {
    for (let x = 0; x < cols; x += 2) {
      const a = y * (cols + 1) + x
      const b = a + (cols + 1) * 2
      indices.push(a, b, a + 2, b, b + 2, a + 2)
    }
  }
  return indices
}
