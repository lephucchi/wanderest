import fs from 'node:fs'
import { MeshoptSimplifier } from 'meshoptimizer'

// Each distant traveller reuses the original vertices, normals, skin weights
// and bones. Clothing is appended at runtime and always keeps its topology.
const {
  models: [male, female],
} = JSON.parse(fs.readFileSync('assets/rig.json', 'utf8'))
const rig = fs.readFileSync('assets/rig.bin')
await MeshoptSimplifier.ready
for (const [model, offset, name] of [
  [male, 0, 'traveller'],
  [female, male.n * 14 + male.count * 2, 'an'],
]) {
  const bytes = rig.subarray(offset)
  const positions = new Float32Array(model.n * 3)
  for (let i = 0; i < positions.length; i++)
    positions[i] =
      bytes.readInt16LE(14 * Math.floor(i / 3) + 2 * (i % 3)) / 10000
  const indices = Uint32Array.from({ length: model.count }, (_, i) =>
    bytes.readUInt16LE(model.n * 14 + i * 2),
  )
  const [lod, error] = MeshoptSimplifier.simplify(
    indices,
    positions,
    3,
    3600 * 3,
    0.006,
  )
  if (model.n > 65535 || lod.length >= indices.length)
    throw Error('Unexpected NPC geometry')
  fs.writeFileSync(
    'assets/' + name + '-lod.bin',
    Buffer.from(Uint16Array.from(lod).buffer),
  )
  console.log(lod.length / 3, 'triangles, relative error', error)
}
