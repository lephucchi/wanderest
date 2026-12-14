// Preprocess the CC0 Boulder 01 glTF supplied by Poly Haven.
import fs from 'node:fs'
import sharp from 'sharp'
import { MeshoptSimplifier as opt } from 'meshoptimizer'
const dir = process.argv[2]
const meta = JSON.parse(fs.readFileSync(dir + '/b.gltf')),
  raw = fs.readFileSync(dir + '/b.bin')
const stump = process.argv[3] === 'stump'
const data = meta.bufferViews.map(
  (v, i) =>
    new (i === 3 ? (stump ? Uint16Array : Uint32Array) : Float32Array)(
      raw.buffer,
      raw.byteOffset + v.byteOffset,
      v.byteLength / (stump && i === 3 ? 2 : 4),
    ),
)
const pos = data[0],
  uv = data[stump ? 1 : 2],
  idx = new Uint32Array(data[3])
await opt.ready
for (const target of stump ? [2600] : [720, 140]) {
  const [tri] = opt.simplifyWithAttributes(
    idx,
    pos,
    3,
    uv,
    2,
    [0.1, 0.1],
    null,
    target * 3,
    1,
    ['Permissive'],
  )
  const [remap, n] = opt.compactMesh(tri),
    out = new Float32Array(2 + n * 5 + tri.length)
  out[0] = n
  out[1] = tri.length
  for (let i = 0; i < remap.length; i++)
    if (remap[i] < n) {
      out.set(
        [
          pos[i * 3] + (stump ? 0 : 0.11),
          pos[i * 3 + 1],
          pos[i * 3 + 2] + (stump ? 0 : 0.04),
          uv[i * 2],
          uv[i * 2 + 1],
        ],
        2 + 5 * remap[i],
      )
    }
  out.set(tri, 2 + n * 5)
  fs.writeFileSync(
    (stump ? 'assets/stump' : 'assets/rock') + target + '.bin',
    Buffer.from(out.buffer),
  )
  console.log(idx.length / 3, '=>', tri.length / 3)
}
await sharp(dir + '/boulder.jpg')
  .resize(512)
  .webp({ quality: 82 })
  .toFile(stump ? 'assets/stump.webp' : 'assets/boulder.webp')
