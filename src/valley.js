import * as T from 'three'
import { Batch, tau, pi } from './art.js'
import { stonework, oldWall, roofTiles, skyTexture } from './surfaces.js'

// The backdrop is a sphere at infinity. Castle, terraces and rooftops in front
// of it are ordinary meshes and have parallax when crossing the valley.
export function valley(scene, back) {
  const sky = new T.Mesh(
    new T.SphereGeometry(98, 28, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { drift: { value: 0 }, skyMap: { value: skyTexture } },
      vertexShader:
        'varying vec3 viewDir;void main(){viewDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float drift;uniform sampler2D skyMap;varying vec3 viewDir;
 void main(){
 vec3 n=normalize(viewDir);
 float u=fract(.494+atan(n.x,-n.z)*.159155);
 float v=.524+asin(clamp(n.y,-1.,1.))*.266;
 vec3 c=texture2D(skyMap,vec2(fract(u+drift),v)).rgb;
 float sun=pow(max(0.,dot(normalize(vec3(.73,.53,-1.)),n)),8.);
 c=mix(c,vec3(.78,.78,.71),.18+.21*(1.-smoothstep(0.,.41,n.y)));
 float halo=max(0.,dot(normalize(vec3(.73,.53,-1.)),n));
 c=mix(c,vec3(.17,.43,.68),.28*smoothstep(.14,.75,n.y));
 c+=vec3(.48,.284,.14)*sun+vec3(1.,.72,.36)*pow(halo,140.);
 c=mix(c,vec3(2.2,1.9,1.35),smoothstep(.99915,.9995,halo));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  // Let opaque surfaces reject covered sky pixels before the panorama lookup.
  sky.renderOrder = 10
  scene.add(sky)
  const b = back,
    stone = 0xb4ac95,
    roof = 0x3d5057,
    ink = 0x242a29
  function tower(x, z, y, r, h, point) {
    const top = y + h
    b.cyl(stone, x, y + h * 0.5, z, r, h, 0.94, 16, 0, 0, 0, stonework)
    for (const [height, w] of [
      [top - 0.35, 1.04],
      [top, 0.995],
      [top - 2.8, 0.978],
      [top - 3.12, 0.986],
    ]) {
      b.cyl(0x968878, x, height, z, r * w, 0.17, 1, 16, 0, 0, 0, oldWall)
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12,
        X = x + Math.sin(a) * r * 0.946,
        Z = z + Math.cos(a) * r * 0.946
      if (!point)
        b.box(stone, X, top + 0.28, Z, r * 0.28, 0.59, 0.41, 0, a, 0, oldWall)
      // Even the northern edge of the walkable map is 23 m south of
      // these towers. Rear slits always face into the opaque tower.
      if (Math.cos(a) < -0.86) continue
      for (let w = 0; w < 2; w++) {
        const yy = top - 1.59 - w * 3.24
        if (yy < y + 0.4) continue
        b.box(ink, X, yy, Z, r * 0.115, 1.27, 0.148, 0, a)
        b.ball(ink, X, yy + 0.63, Z, r * 0.057, 0.19, 0.071, 0, 0, a)
      }
    }
    if (point) {
      const cap = 1.2 + 1.9 * r
      b.cyl(
        roof,
        x,
        top + cap * 0.5,
        z,
        r * 1.13,
        cap,
        0.02,
        16,
        0,
        0,
        0,
        roofTiles,
      )
      b.cyl(ink, x, top + cap, z, 0.045, 2.7, 0.61, 6)
      b.box(
        0x9d3a20,
        x + 0.93,
        top + cap + 0.75,
        z,
        1.85,
        0.64,
        0.035,
        0.1,
        -0.35,
        -0.12,
      )
    }
  }
  for (let k = -7; k <= 7; k++) {
    const r = Math.abs(k),
      x = k * 1.95 + 1,
      z = -37 + Math.cos(k * 1.25) * 1.6
    const h = 5.3 + (7 - r) * 0.58
    b.stone(x, -1, z, 5.9 + (7 - r) * 0.58, k * 3.8, false)
    b.box(stone, x, h * 0.5, z, 2.28, h, 4, 0, 0.06 * k, 0, stonework)
  }
  for (const k of [-1, 1]) {
    tower(1 + k * 3.7, -35, 6, 1.58, 7.6, true)
    tower(1 + k * 7.56, -35, 4, 1.62, 5.4, false)
    tower(1 + k * 11.51, -36, 3, 1.3, 4.86, true)
    tower(1 + k * 2.98, -40, 8, 1.28, 7.48, true)
  }
  tower(1, -38, 7, 2.4, 10.61, true)
  // Stone viaduct in the middle distance.
  for (let j = 0; j < 6; j++) {
    const x = -12 + j * 4.75,
      z = -23.1
    b.box(stone, x, 2.3, z, 1.16, 4.6, 2.12, 0, 0, 0, oldWall)
    if (j < 5) {
      b.box(stone, x + 2.375, 5, z, 4.8, 1.09, 2.12, 0, 0, 0, stonework)
      for (let n = 0; n < 13; n++) {
        const a = ((n + 0.5) * pi) / 13
        b.box(
          0xb2a58e,
          x + 2.375 + 2.02 * Math.cos(a),
          2.43 + 2.02 * Math.sin(a),
          z,
          0.53,
          0.54,
          2.24,
          0,
          0,
          a,
          oldWall,
        )
      }
    }
  }
  const birds = []
  for (let j = 0; j < 7; j++) {
    const wing = new Batch(scene)
    for (const sign of [-1, 1]) {
      wing.beam(0x302720, [0, 0, 0], [sign * 0.18, 0.072, 0], 0.038, 0.092)
      wing.beam(
        0x322923,
        [sign * 0.18, 0.072, 0],
        [sign * 0.44, -0.01, 0.04],
        0.024,
        0.053,
      )
    }
    birds.push(wing.finish(false))
  }
  return (cam, time) => {
    sky.material.uniforms.drift.value = 0.012 * Math.sin(time * 0.026)
    sky.position.copy(cam.position)
    birds.forEach((o, k) => {
      const a = time * 0.092 + k * 0.13
      o.position.set(
        1 + Math.sin(a) * 11,
        8.81 + Math.cos(time * 0.61 + k) * 0.68 + k * 0.236,
        -19 + Math.cos(a) * 6.4,
      )
      o.rotation.y = -a + 1.42
      o.rotation.z = 0.25 * Math.cos(time + k)
      o.scale.y = 0.7 + 0.65 * Math.sin(time * 5 + k)
    })
  }
}
