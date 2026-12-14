import { build } from 'esbuild'
import fs from 'node:fs'
const compiled = await build({
  entryPoints: ['src/game.js'],
  bundle: true,
  minify: true,
  write: false,
  loader: { '.bin': 'binary', '.webp': 'dataurl' },
  legalComments: 'eof',
  target: 'es2020',
})
const license = fs.readFileSync('node_modules/three/LICENSE', 'utf8')
const js =
  '/*! Three.js\n' +
  license +
  '\n*/\n' +
  compiled.outputFiles[0].text.replaceAll('</script', '<\\/script')
const page = fs
  .readFileSync('src/page.html', 'utf8')
  .replace('/*GAME*/', () => js)
fs.writeFileSync('index.html', page)
fs.mkdirSync('dist', { recursive: true })
fs.writeFileSync('dist/index.html', page)
console.log(Buffer.byteLength(page), 'bytes')
