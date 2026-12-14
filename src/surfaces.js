import stones from '../assets/castle.webp'
import stonesN from '../assets/castleN.webp'
import roof from '../assets/slate.webp'
import roofN from '../assets/slateN.webp'
import paving from '../assets/paving.webp'
import pavingN from '../assets/pavingN.webp'
import weave from '../assets/wool.webp'
import weaveN from '../assets/woolN.webp'
import wall from '../assets/ashlar.webp'
import wallN from '../assets/ashlarN.webp'
import worn from '../assets/metal.webp'
import skyFile from '../assets/alps.webp'
import * as T from 'three'
import timber from '../assets/wood.webp'
import timberN from '../assets/woodN.webp'
import lime from '../assets/lime.webp'
import ground from '../assets/soil.webp'
import groundN from '../assets/soilN.webp'
import grass from '../assets/grass.webp'
import hide from '../assets/leather.webp'
import hideN from '../assets/leatherN.webp'
import barkImage from '../assets/bark.webp'

function repeat(src) {
  const t = new T.TextureLoader().load(src)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
const mudTexture = repeat(ground),
  mudNormal = repeat(groundN),
  meadow = repeat(grass)
function surface(src, normal, factor, strength = 0.5) {
  const m = new T.MeshLambertMaterial({ vertexColors: true, map: repeat(src) })
  if (normal) {
    m.normalMap = repeat(normal)
    m.normalScale.setScalar(strength)
  }
  m.color.setRGB(...factor)
  return m
}
export const wood = surface(timber, timberN, [2.35, 2.54, 2.8], 0.77)
export const bark = surface(barkImage, null, [2.94, 3.32, 3.77])
export const chalk = surface(lime, null, [2.23, 2.25, 2.96])
export const leather = surface(hide, hideN, [3.0, 4.82, 10.5], 0.7)
export const mud = new T.MeshLambertMaterial({
  vertexColors: true,
  map: mudTexture,
  normalMap: mudNormal,
})
mud.color.setRGB(2.32, 2.7, 3.3)
export const stonework = surface(stones, stonesN, [2.49, 2.63, 2.74], 0.98)
export const oldWall = surface(wall, wallN, [1.84, 2.05, 2.14], 0.82)
export const roofTiles = surface(roof, roofN, [1.95, 1.96, 2.15], 0.97)
export const wool = surface(weave, weaveN, [2.15, 2.1, 2.04], 0.67)
export const skyTexture = repeat(skyFile)
skyTexture.colorSpace = T.SRGBColorSpace
const setts = repeat(paving),
  settsNormal = repeat(pavingN)
export function landMaterial() {
  const m = new T.MeshLambertMaterial({
    vertexColors: true,
    map: mudTexture,
    normalMap: mudNormal,
  })
  m.normalScale.set(0.86, 0.86)
  m.onBeforeCompile = (sh) => {
    sh.uniforms.meadow = { value: meadow }
    sh.uniforms.pavingTex = { value: setts }
    sh.uniforms.pavingNorm = { value: settsNormal }
    sh.fragmentShader =
      'uniform sampler2D meadow,pavingTex,pavingNorm;\n' +
      sh.fragmentShader.replace(
        '#include <map_fragment>',
        `
 vec3 grit=texture2D(map,vMapUv).rgb;
 float green=smoothstep(.77,1.19,vColor.g/(vColor.r+.001));
 vec3 sod=texture2D(meadow,vMapUv*.82).rgb;
 vec3 base=mix(grit*vec3(2.48,2.65,2.87),sod*vec3(2.26,2.42,2.71),green);
 vec3 path=texture2D(pavingTex,vMapUv*.87).rgb;
 float worn=smoothstep(.2,.53,grit.g+.31*grit.b);
 float road=(1.-green)*.87*worn;
 base=mix(base,path*vec3(1.77,2.14,2.67),road);
 diffuseColor.rgb*=base*base*.78+.075;
 `,
      )
  }
  const patch = m.onBeforeCompile
  m.onBeforeCompile = (sh) => {
    patch(sh)
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      T.ShaderChunk.normal_fragment_maps.replace(
        'texture2D( normalMap, vNormalMapUv )',
        'mix(texture2D(normalMap,vNormalMapUv),texture2D(pavingNorm,vMapUv*.87),road)',
      ),
    )
  }
  return m
}
// The valley and the metal share the same panoramic environment.
export function skylight() {
  skyTexture.mapping = T.EquirectangularReflectionMapping
  patina.envMap = skyTexture
  patina.envMapIntensity = 1.25
}
export const patina = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.512,
  roughnessMap: repeat(worn),
  map: repeat(lime),
  color: new T.Color().setRGB(2.14, 2.19, 2.73),
  metalness: 0.79,
  normalMap: repeat(hideN),
  normalScale: new T.Vector2(0.27, 0.27),
})
