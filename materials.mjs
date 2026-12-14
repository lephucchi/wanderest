import sharp from 'sharp'
const src = process.argv[2]
for (const [name, asset, dim] of [
  ['wood', 'medieval_wood', 512],
  ['soil', 'forest_ground_04', 768],
  ['grass', 'grass_ground', 512],
  ['leather', 'brown_leather', 256],
  ['bark', 'jolcham_oak_bark_01', 512],
  ['lime', 'white_plaster_rough_02', 512],
]) {
  const img = sharp(src + '/' + asset + '-Diffuse.jpg')
  const stats = await img.stats()
  console.log(
    name,
    stats.channels.map((c) => Math.round(c.mean)),
  )
  await img
    .resize(dim)
    .webp({ quality: 80 })
    .toFile('assets/' + name + '.webp')
  if (name === 'soil' || name === 'leather' || name === 'wood')
    await sharp(src + '/' + asset + '-nor_gl.jpg')
      .resize(384)
      .webp({ quality: 77 })
      .toFile('assets/' + name + 'N.webp')
}
