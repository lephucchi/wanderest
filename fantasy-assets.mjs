import sharp from 'sharp'
const dir = process.argv[2]
for (const [key, name, d] of [
  ['castle', 'medieval_wall_02', 768],
  ['wool', 'poly_wool_herringbone', 384],
  ['slate', 'roof_slates_03', 512],
  ['paving', 'mossy_cobblestone', 768],
  ['metal', 'rusty_metal_03', 512],
  ['ashlar', 'old_stone_wall_02', 512],
]) {
  for (const map of key === 'metal' ? ['Rough'] : ['Diffuse', 'nor_gl']) {
    const file = sharp(dir + '/' + name + '-' + map + '.jpg')
    const s = await file.stats()
    console.log(
      key,
      map,
      s.channels.map((x) => Math.round(x.mean)),
    )
    await file
      .resize(map === 'nor_gl' ? 384 : d)
      .webp({ quality: map === 'nor_gl' ? 76 : 82 })
      .toFile('assets/' + key + (map === 'nor_gl' ? 'N' : '') + '.webp')
  }
}
await sharp(dir + '/alps_field.jpg', { limitInputPixels: 500000000 })
  .resize(2560)
  .webp({ quality: 77 })
  .toFile('assets/alps.webp')
