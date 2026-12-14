import { Batch, glow } from '../art.js'

// Shared floating core, different silhouettes even without the emissive details.
export function spirit(scene, i) {
  const b = new Batch(scene),
    jade = 0x73ffe1,
    brass = 0xe5ad56
  b.ball(0x21243b, 0, 0, 0, 0.38, 0.46, 0.34, 1)
  for (const s of [-1, 1]) {
    b.ball(
      jade,
      0.125 * s,
      0.06,
      0.322,
      0.065,
      0.039,
      0.036,
      1,
      0,
      0,
      s * 0.4,
      glow,
    )
    if (i === 2) {
      for (let j = 0; j < 2; j++) {
        const angle = s * (j ? -0.9 : 0.78)
        b.ball(
          j ? 0x9b4642 : 0xe89154,
          s * 0.59,
          j ? -0.28 : 0.31,
          -0.1,
          0.34,
          0.67,
          0.09,
          1,
          0,
          0,
          -angle,
        )
        b.ball(
          0x492641,
          s * 0.74,
          j ? -0.37 : 0.46,
          0,
          0.14,
          0.18,
          0.045,
          1,
          0,
          0,
          -angle,
        )
        b.ball(brass, s * 0.74, j ? -0.37 : 0.46, 0.05, 0.058, 0.058, 0.027, 1)
      }
      b.beam(brass, [0, 0.27, 0], [s * 0.37, 0.78, 0], 0.036)
    } else if (i === 3) {
      for (let k = 0; k < 3; k++) {
        const knee = [s * 0.82, -0.18, k * 0.3 - 0.3]
        b.beam(0x98502f, [0, 0, 0], knee, 0.135)
        b.beam(brass, knee, [s * 0.99, -0.61, k * 0.4 - 0.4], 0.085)
      }
      b.ball(0xdb6636, s * 0.69, 0.08, 0.31, 0.27, 0.32, 0.22, 1)
      b.cyl(brass, s * 0.69, 0.45, 0.31, 0.17, 0.39, 0.03, 6, 0, 0, s * 0.48)
    } else if (i === 4) {
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 6
        b.cyl(
          k % 2 ? 0x26746a : 0x88bd6c,
          s * 0.59 * Math.sin(a),
          s * 0.59 * Math.cos(a),
          0,
          0.175,
          0.75,
          0.03,
          5,
          0,
          0,
          -a + (s < 0 ? Math.PI : 0),
        )
      }
    } else {
      b.beam(brass, [s * 0.4, -0.42, 0], [s * 0.4, 0.45, 0], 0.058)
      for (let k = 0; k < 3; k++)
        b.ball(
          0x70cfff,
          s * (0.14 + k * 0.087),
          -0.51 - k * 0.17,
          0,
          0.045,
          0.106,
          0.045,
          1,
          0,
          0,
          s * 0.26,
          glow,
        )
    }
  }
  if (i === 3) b.cyl(brass, 0, 0.32, 0, 0.58, 0.34, 0.55, 8)
  if (i === 5) {
    b.cyl(0x35658e, 0, 0.58, 0, 0.62, 0.38, 0.08, 6)
    b.cyl(brass, 0, -0.38, 0, 0.33, 0.15, 1.5, 6)
  }
  return b.finish(false)
}
