import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { elevation, trails, radius, mill } from './travel.js'

let noise
// A single repeating octave stack, generated once. The sky only samples the atlas.
export function atlas() {
  if (noise) return noise
  const size = 256,
    values = new Float32Array(size * size)
  let seed = 174
  for (let n = 4; n <= 128; n *= 2) {
    const grid = Float32Array.from(
      { length: n * n },
      () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296,
    )
    const at = (x, y) => grid[(x % n) + n * (y % n)]
    const smooth = (t) => t * t * (3 - 2 * t)
    for (let i = 0; i < values.length; i++) {
      const x = ((i % size) * n) / size,
        y = (Math.floor(i / size) * n) / size
      const a = Math.floor(x),
        b = Math.floor(y),
        u = smooth(x - a),
        v = smooth(y - b)
      values[i] +=
        ((at(a, b) * (1 - u) + at(a + 1, b) * u) * (1 - v) +
          (at(a, b + 1) * (1 - u) + at(a + 1, b + 1) * u) * v) *
        Math.pow(4 / n, 0.68)
    }
  }
  noise = new T.DataTexture(
    Uint8Array.from(values, (v) => Math.min(255, v * 105)),
    size,
    size,
    T.RedFormat,
  )
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.magFilter = noise.minFilter = T.LinearFilter
  noise.needsUpdate = true
  return noise
}
function atmosphere(scene, id, time) {
  const sky = new T.Mesh(
    new T.SphereGeometry(100, 32, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { t: time, cloud: { value: atlas() } },
      defines: { REGION: id },
      vertexShader: `varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir; uniform float t;uniform sampler2D cloud;
      void main(){
        vec3 n=normalize(dir);
        float y=max(0.,n.y);
        vec2 uv=n.xz/(.24+y)*.28;
        vec2 drift=vec2(t*.0025,t*.0007);
        float f=texture2D(cloud,uv+drift).r*.77+texture2D(cloud,uv*2.4+drift*1.6).r*.23;
        float a=smoothstep(.43,.57,f)*smoothstep(.01,.15,y);
        #if REGION == 3 || REGION == 5
        vec3 col=mix(vec3(.19,.32,.48),vec3(.019,.032,.13),smoothstep(0.,.58,y));
        #if REGION == 5
        col=mix(vec3(.59,.59,.76),vec3(.035,.095,.19),smoothstep(.0,.69,y));
        col+=vec3(.22,.31,.35)*a*.52;
        #else
        float arc=y-.45-.12*sin(n.x*5.+n.z*3.+t*.13)-.04*sin(13.*n.x+t*.26);
        float curtain=.43+.57*texture2D(cloud,vec2(n.x*3.+n.z+t*.02,y*.28)).r;
        col+=curtain*exp(-abs(arc)*6.)*(.35+.65*smoothstep(-.15,.04,arc))*mix(vec3(.04,1.,.69),vec3(.48,.22,.9),smoothstep(0.,.26,arc));
        #endif
        vec2 p=uv*470.;float star=fract(sin(dot(floor(p),vec2(64.5,137.1)))*4723.7);
        col+=smoothstep(.978,1.,star)*(1.-smoothstep(.04,.37,length(fract(p)-.5)))*smoothstep(.04,.25,y);
        float moon=length(n-normalize(vec3(.52,.46,-1.)));
        col+=vec3(.9,.97,1.)*(1.-smoothstep(.032,.035,moon)+.48*exp(-12.*moon));
        #else
        #if REGION == 2
        vec3 low=vec3(1.,.62,.37),high=vec3(.24,.23,.51),lit=vec3(1.,.68,.46),shade=vec3(.59,.32,.46);
        vec3 sun=normalize(vec3(-.42,.136,-1.));
        #elif REGION == 4
        vec3 low=vec3(1.,.71,.55),high=vec3(.12,.48,.66),lit=vec3(1.,.95,.78),shade=vec3(.64,.48,.64);
        vec3 sun=normalize(vec3(-.34,.32,-1.));
        #else
        vec3 low=vec3(.99,.83,.69),high=vec3(.043,.35,.68),lit=vec3(1.,.98,.91),shade=vec3(.61,.75,.88);
        vec3 sun=normalize(vec3(.58,.5,-1.));
        #endif
        vec3 col=mix(low,high,pow(smoothstep(.0,.85,y),.42));
        float d=length(n-sun);
        // A second sample toward the sun gives the cloud banks a fine golden rim.
        float edge=texture2D(cloud,uv+drift+sun.xz*.018).r;
        float rim=clamp((f-edge)*6.,0.,1.)*exp(-1.9*d);
        vec3 vapor=mix(lit,shade,smoothstep(.46,.73,f));
        col=mix(col,vapor+rim*vec3(.54,.32,.13),a*.96);
        col+=vec3(.24,.15,.09)*exp(-abs(y-.09)*13.)*max(0.,1.-d);
        #if REGION == 1
        col+=vec3(1.,.82,.54)*(.38*exp(-6.*d)+.07*exp(-1.8*d));
        col=mix(col,vec3(1.,1.,.94),1.-smoothstep(.044,.049,d));
        #else
        col+=vec3(1.,.79,.43)*(1.-smoothstep(.048,.051,d)+.68*exp(-5.*d)+.15*exp(-1.8*d));
        #endif
        #endif
        gl_FragColor=vec4(col,1.);
      }`,
    }),
  )
  sky.renderOrder = 10
  scene.add(sky)
  return sky
}

export function landscapeView(id) {
  const scene = new T.Scene(),
    t = { value: 0 },
    sky = atmosphere(scene, id, t)
  const forest = id === 5,
    meadow = id === 4,
    reach = radius(id),
    night = id === 3 || forest,
    coast = id === 2
  let seed = 344 * id
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const tau = 2 * Math.PI
  const mist = forest
    ? 0x527490
    : meadow
      ? 0xffc990
      : night
        ? 0x49648c
        : coast
          ? 0xffb780
          : 0xffe4c7
  scene.fog = new T.FogExp2(mist, forest ? 0.041 : coast ? 0.021 : 0.016)
  scene.add(
    new T.HemisphereLight(
      night ? 0x98d7ff : 0xfff6df,
      night ? 0x485491 : 0x9785a2,
      night ? 1 : 1.65,
    ),
  )
  const sun = new T.DirectionalLight(
    night ? 0x80caff : coast ? 0xff9b68 : 0xffe7ba,
    night ? 1.05 : 2.05,
  )
  sun.position.set(coast || meadow ? -6 : 6, meadow ? 4 : 6, -10)
  scene.add(sun)
  const mat = new T.MeshLambertMaterial({
    vertexColors: true,
    flatShading: true,
    side: T.DoubleSide,
  })
  // Reuse unit shapes within this scene, writing the final vertex streams
  // directly. No per-tree geometry clones or intermediate GPU buffers.
  const vertices = [],
    pigment = []
  const rock = new T.IcosahedronGeometry(1).attributes.position
  const profiles = new Map()
  const color = new T.Color()
  function tinted(g, c, x, y, z, w, h, d, ry = 0) {
    g.scale(w, h, d).rotateY(ry).translate(x, y, z)
    if (g.index) g = g.toNonIndexed()
    g.deleteAttribute('uv')
    const colors = []
    color.set(c)
    for (let i = 0; i < g.attributes.position.count; i++)
      colors.push(color.r, color.g, color.b)
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    return g
  }
  function shape(unit, c, x, y, z, w, h, d, angle = 0) {
    color.set(c)
    const cs = Math.cos(angle),
      sn = Math.sin(angle)
    for (let i = 0; i < unit.count; i++) {
      const u = unit.getX(i) * w,
        v = unit.getZ(i) * d
      vertices.push(
        x + cs * u + sn * v,
        y + h * unit.getY(i),
        z + cs * v - sn * u,
      )
      pigment.push(color.r, color.g, color.b)
    }
  }
  const cone = (x, y, z, w, h, c, ratio = 0, n = 8) => {
    const key = ratio + '/' + n
    if (!profiles.has(key))
      profiles.set(
        key,
        new T.CylinderGeometry(ratio, 1, 1, n).toNonIndexed().attributes
          .position,
      )
    shape(profiles.get(key), c, x, y + h / 2, z, w, h, w)
  }
  const stone = (x, y, z, w, h, c) =>
    shape(rock, c, x, y, z, w, h, w * 0.84, rand() * tau)
  const ridgeMaterial = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    vertexColors: true,
  })
  // Layered ridges around the entire horizon, with a low gap facing the sea.
  for (let k = 0; k < 3; k++) {
    const radius = 33 + k * 17,
      count = 192,
      verts = [],
      colors = [],
      ix = []
    for (let i = 0; i <= count; i++) {
      const a = (i / count) * tau,
        x = Math.sin(a),
        z = -Math.cos(a)
      const height =
        (4 +
          3 * k +
          4 * Math.cos(7 * a + k) +
          2 * Math.sin(15 * a) +
          Math.cos(34 * a) +
          0.7 * Math.sin(71 * a)) *
        (coast ? 0.47 : 1)
      const peak =
        coast && z < -0.45 ? height - 13 : height * (id === 1 ? 0.71 : 1)
      for (const [y, offset] of [
        [-13, -6],
        [peak - 2.4, -1.3],
        [peak, 0],
      ]) {
        verts.push(x * (radius + offset), y, z * (radius + offset))
        color.set(night ? 0x40568c : coast ? 0x71405d : 0x586f91)
        if (y === peak && peak > 8) color.set(night ? 0xb9e7ff : 0xfff3da)
        color.multiplyScalar(0.52 + rand() * 0.39)
        if (id === 1 && y < 0) color.lerp(new T.Color(0xf6e6ed), 0.88)
        colors.push(...color.toArray())
      }
      if (i < count)
        for (let j = 0; j < 2; j++) {
          const v = i * 3 + j
          ix.push(v, v + 1, v + 3, v + 3, v + 1, v + 4)
        }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    g.setIndex(ix)
    scene.add(new T.Mesh(g, ridgeMaterial))
  }
  const side = trails[id] ? 58 : 38,
    segments = trails[id] ? 72 : 56
  const land = new T.PlaneGeometry(side, side, segments, segments).rotateX(
    -Math.PI / 2,
  )
  const pos = land.attributes.position,
    colors = []
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      r = Math.hypot(x, z)
    pos.setY(i, elevation(id, x, z))
    color.set(
      r > reach + 1
        ? 0x554759
        : forest
          ? 0x396366
          : meadow
            ? 0x94a642
            : night
              ? 0xdbe5ff
              : coast
                ? 0xb68147
                : 0x96ad53,
    )
    if (trails[id] && Math.abs(x - 1.6 * Math.sin(z * 0.35)) < 1.12)
      color.set(forest ? 0x817881 : 0xd0ad66)
    color.multiplyScalar(0.76 + rand() * 0.33)
    colors.push(...color.toArray())
  }
  land.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  land.computeVertexNormals()
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.sunClock = t
    shader.vertexShader =
      'uniform float sunClock;\n' +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        `#include <color_vertex>
      float shadow=sin(position.x*.26+position.z*.19-sunClock*.19);
      vColor.rgb*=mix(vec3(.64,.7,.88),vec3(1.12,1.06,.98),smoothstep(-.65,.5,shadow));`,
      )
  }
  scene.add(new T.Mesh(land, mat))
  const sea = new T.Mesh(
    new T.PlaneGeometry(162, 162).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { t, cloud: { value: atlas() } },
      defines: { REGION: id },
      vertexShader: `varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 p;uniform float t;uniform sampler2D cloud;
    void main(){
      vec3 view=normalize(p-cameraPosition);
      #if REGION == 2
        float wave=texture2D(cloud,p.xz*vec2(.065,.43)+vec2(0.,.048*t)).r;
        float beam=max(0.,1.-abs(view.x+.387+wave*.04-.019)*4.);
        // Reflect the same cloud field and drift as the sunset overhead.
        float h=max(0.,-view.y+(wave-.44)*.095);
        vec2 uv=view.xz/(.24+h)*.28;
        vec2 drift=vec2(t*.0025,t*.0007);
        float f=texture2D(cloud,uv+drift).r*.77+texture2D(cloud,uv*2.4+drift*1.6).r*.23;
        vec3 sky=mix(vec3(1.,.62,.37),vec3(.24,.23,.51),pow(smoothstep(0.,.85,h),.42));
        sky=mix(sky,mix(vec3(1.,.68,.46),vec3(.59,.32,.46),smoothstep(.46,.73,f)),smoothstep(.43,.57,f));
        vec3 col=mix(vec3(.12,.16,.34),sky,.78-.39*h+.14*(wave-.45));
        col+=vec3(1.,.64,.25)*pow(beam,3.)*smoothstep(.28,.61,wave)*1.77;
      #else
        float haze=texture2D(cloud,p.xz*.036+t*.003).r;
        vec3 col=mix(vec3(.49,.62,.82),vec3(1.,.96,.89),haze);
        #if REGION == 3
          col*=vec3(.35,.49,.64);
        #endif
      #endif
      gl_FragColor=vec4(col,1.);
    }`,
    }),
  )
  sea.position.y = -2.2
  // Scalloped banks of mist between the peak and the mountain silhouettes.
  let bank
  if (id === 1) {
    const unit = new T.IcosahedronGeometry(1, 1).attributes.position
    const positions = new Float32Array(unit.count * 124 * 3)
    const shades = new Float32Array(positions.length)
    let at = 0
    for (let i = 0; i < 124; i++) {
      const a = i * 2.4,
        r = 20 + rand() * 23
      const width = 3 + rand() * 4,
        height = 1 + rand() * 2.6
      const x = Math.sin(a) * r,
        y = -2.1 + rand() * 2.2,
        z = Math.cos(a) * r
      for (let j = 0; j < unit.count; j++) {
        positions[at] = x + unit.getX(j) * width
        positions[at + 1] = y + unit.getY(j) * height
        positions[at + 2] = z + unit.getZ(j) * 3.7
        const level = T.MathUtils.smoothstep(positions[at + 1], -1.9, 2.4)
        shades[at++] = 0.48 + 0.52 * level
        shades[at++] = 0.62 + 0.34 * level
        shades[at++] = 0.88 + 0.03 * level
      }
    }
    const banks = new T.BufferGeometry()
    banks.setAttribute('position', new T.BufferAttribute(positions, 3))
    banks.setAttribute('color', new T.BufferAttribute(shades, 3))
    bank = new T.Mesh(banks, new T.MeshBasicMaterial({ vertexColors: true }))
    scene.add(bank)
  }
  scene.add(sea)
  for (let i = 0; i < 64; i++) {
    const a = i * 2.4,
      r = reach + 0.9 + rand() * 1.3,
      x = r * Math.sin(a),
      z = r * Math.cos(a)
    if (z < -7 && Math.abs(x) < 7) continue
    const y = elevation(id, x, z)
    stone(x, y, z, 0.35 + rand(), 0.3 + rand(), night ? 0xa2bcdd : 0x655966)
    if (!coast && i % 3 === 0) {
      const h = 1.8 + rand() * 4
      cone(x, y - 0.3, z, 0.14, h, 0x442f38)
      for (let j = 0; j < 3; j++)
        cone(
          x,
          y + h * (0.14 + 0.21 * j),
          z,
          h * (0.25 - j * 0.047),
          h * 0.59,
          night ? 0x34556d : 0x285253,
        )
    }
  }
  if (coast) {
    const x = 11,
      z = -19
    stone(x, -2.1, z, 6, 3.8, 0x4b4050)
    for (let j = 0; j < 5; j++)
      cone(
        x,
        1.2 + j * 1.42,
        z,
        1.53 - j * 0.115,
        1.42,
        j % 2 ? 0xaf3024 : 0xffecd5,
        0.92,
        16,
      )
    cone(x, 8.3, z, 1.29, 0.24, 0x342741, 1, 16)
    cone(x, 8.54, z, 0.76, 1.28, 0xffef8a, 1)
    for (let j = 0; j < 8; j++)
      cone(
        x + 0.77 * Math.sin((j * tau) / 8),
        8.52,
        z + 0.77 * Math.cos((j * tau) / 8),
        0.043,
        1.35,
        0x382541,
        1,
      )
    cone(x, 9.82, z, 1.19, 0.94, 0x9c2f2c)
    cone(x, 10.66, z, 0.049, 1.03, 0x242336)
  }
  if (!night || forest) {
    const blades = [],
      weights = [],
      shades = []
    for (let i = 0; i < (trails[id] ? 12000 : 3600); i++) {
      const x = (rand() * 2 - 1) * (reach + 1.2),
        z = (rand() * 2 - 1) * (reach + 1.2)
      if (
        Math.hypot(x, z) > reach + 0.7 ||
        Math.abs(x - 1.6 * Math.sin(z * 0.35)) < 0.88 + rand() * 0.4
      )
        continue
      const y = elevation(id, x, z) - 0.04,
        h = 0.14 + rand() * 0.35,
        w = 0.025 + rand() * 0.06
      color.set(forest ? 0x153d43 : coast ? 0xd38a3c : 0x749143)
      blades.push(x - w, y, z, x + w, y, z, x + 0.11, y + h, z)
      weights.push(0, 0, 1)
      shades.push(
        ...color.toArray(),
        ...color.toArray(),
        ...(forest ? [0.08, 0.29, 0.24] : [0.91, 0.83, 0.36]),
      )
      if (i % (forest ? 15 : meadow ? 2 : 5) === 0) {
        color.set(
          forest ? 0x75e2d7 : [0xfff6dd, 0xffb920, 0xff8376, 0xcc9bff][i % 4],
        )
        blades.push(
          x + 0.04,
          y + h - 0.058,
          z,
          x + 0.2,
          y + h,
          z,
          x + 0.09,
          y + h + 0.086,
          z,
        )
        weights.push(1, 1, 1)
        for (let j = 0; j < 3; j++) shades.push(...color.toArray())
        if (meadow) {
          // Cross the corolla so it reads from the side of the trail, too.
          blades.push(
            x + 0.11,
            y + h - 0.046,
            z - 0.11,
            x + 0.11,
            y + h + 0.065,
            z + 0.12,
            x + 0.11,
            y + h + 0.11,
            z - 0.05,
          )
          weights.push(1, 1, 1)
          for (let j = 0; j < 3; j++)
            shades.push(color.r, color.g * 0.86, color.b * 0.75)
        }
      }
    }
    const grass = new T.BufferGeometry()
    grass.setAttribute('flex', new T.Float32BufferAttribute(weights, 1))
    grass.setAttribute('position', new T.Float32BufferAttribute(blades, 3))
    grass.setAttribute('color', new T.Float32BufferAttribute(shades, 3))
    const bladesMat = new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
    })
    bladesMat.onBeforeCompile = (shader) => {
      shader.uniforms.breeze = t
      shader.vertexShader =
        'uniform float breeze;attribute float flex;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        float gust=sin(position.x*.62+position.z*.46-breeze*1.6);
        transformed.x+=.085*gust*flex;`,
        )
    }
    scene.add(new T.Mesh(grass, bladesMat))
  }
  let sails
  if (meadow) {
    const [x, z] = mill,
      base = elevation(id, x, z) - 0.45
    cone(x, base, z, 2.1, 7.4, 0xffce95, 0.67, 14)
    cone(x, base + 7, z, 2, 2.7, 0x963e35, 0, 14)
    cone(x, base + 5.2, z, 1.78, 0.22, 0x744137, 1, 14)
    cone(x, base - 0.36, z, 2.2, 1.38, 0x735354, 0.97, 14)
    cone(x, base + 6.88, z, 2.04, 0.14, 0x543437, 1, 14)
    const timber = new T.BoxGeometry().toNonIndexed().attributes.position
    shape(timber, 0x553132, x, base + 1.32, z + 2, 1.16, 2.7, 0.34)
    for (let i = -2; i <= 2; i++)
      shape(
        timber,
        0x905031,
        x + i * 0.19,
        base + 1.28,
        z + 2.19,
        0.177,
        2.42,
        0.06,
      )
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
      const frame = (c, u, y, r, w, h) =>
        shape(
          timber,
          c,
          x + Math.sin(a) * r + Math.cos(a) * u,
          base + y,
          z + Math.cos(a) * r - Math.sin(a) * u,
          w,
          h,
          0.19,
          a,
        )
      frame(0x452436, 0, 3.98, 1.76, 0.85, 1.14)
      for (const u of [-0.17, 0.17])
        for (const y of [3.78, 4.18]) frame(0xffbe62, u, y, 1.8, 0.27, 0.34)
      frame(0x6b3531, 0, 3.39, 1.84, 1.16, 0.14)
    }
    const parts = []
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2
      parts.push(
        tinted(
          new T.BoxGeometry(),
          0x6a372a,
          0,
          2.55,
          0,
          0.14,
          5.1,
          0.14,
        ).rotateZ(angle),
        tinted(
          new T.BoxGeometry(),
          0xfff1ce,
          0.49,
          3.2,
          0,
          0.92,
          3.45,
          0.08,
        ).rotateZ(angle),
        tinted(
          new T.BoxGeometry(),
          0xbd432e,
          0.49,
          4.6,
          0.08,
          0.92,
          0.28,
          0.08,
        ).rotateZ(angle),
      )
    }
    sails = new T.Mesh(mergeGeometries(parts), mat)
    sails.position.set(x, base + 6.5, z + 2.1)
    scene.add(sails)
  }
  if (forest) {
    for (let i = 0; i < 170; i++) {
      const a = i * 2.4,
        r = 23 + rand() * 7
      const x = r * Math.sin(a),
        z = r * Math.cos(a)
      const h = x > 6 && x < 16 && z < -15 ? 9 : 7 + rand() * 14
      cone(x, -3, z, 0.38 + rand() * 0.46, h, 0x342939, 0.43, 6)
      for (let k = 0; k < 3; k++)
        cone(
          x,
          h * (0.38 + 0.16 * k) - 3,
          z,
          3.7 - k * 0.7,
          h * 0.54,
          k === 2 ? 0x286368 : 0x133c44,
          0,
          6,
        )
    }
    for (const [x, z] of trails[id]) {
      const y = elevation(id, x, z)
      for (let i = 0; i <= 12; i++) {
        const a = (Math.PI * i) / 12
        stone(
          x + 2.4 * Math.cos(a),
          y + 0.95 + 2.6 * Math.sin(a),
          z,
          0.55,
          0.58,
          0x66999b,
        )
      }
      for (const dx of [-2.4, 2.4])
        cone(x + dx, y - 0.7, z, 0.51, 1.8, 0x587676, 1)
    }
  }
  const solid = new T.BufferGeometry()
  solid.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  solid.setAttribute('color', new T.Float32BufferAttribute(pigment, 3))
  solid.computeVertexNormals()
  scene.add(new T.Mesh(solid, mat))
  const balloons = []
  if (id === 1) {
    const g = new T.SphereGeometry(2, 32, 14).toNonIndexed(),
      c = []
    for (let i = 0; i < g.attributes.position.count; i++) {
      color.set(
        Math.floor(g.attributes.uv.getX(i) * 8 + 0.001) % 2
          ? 0xf46233
          : 0xffdda0,
      )
      c.push(...color.toArray())
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
    g.deleteAttribute('uv')
    const parts = [
      g,
      tinted(
        new T.BoxGeometry(0.61, 0.52, 0.55),
        0x7f4233,
        0,
        -2.64,
        0,
        1,
        1,
        1,
      ),
      tinted(
        new T.CylinderGeometry(0.95, 0.27, 0.77, 12),
        0xe2883a,
        0,
        -2,
        0,
        1,
        1,
        1,
      ),
    ]
    for (let j = 0; j < 4; j++)
      parts.push(
        tinted(
          new T.CylinderGeometry(0.014, 0.014, 0.54, 3),
          0x6d4034,
          j % 2 ? 0.24 : -0.24,
          -2.31,
          j < 2 ? 0.2 : -0.2,
          1,
          1,
          1,
        ),
      )
    const envelope = mergeGeometries(parts)
    for (const [x, y, z, s] of [
      [-10, 6, -16, 1],
      [7, 4, -26, 0.62],
      [-4, 9, -32, 0.5],
    ]) {
      const balloon = new T.Mesh(envelope, mat)
      balloon.scale.set(s, 1.23 * s, s)
      balloon.position.set(x, y, z)
      scene.add(balloon)
      balloons.push({ balloon, x, y })
    }
  }
  const beacons = []
  let sparks, guides
  if (trails[id]) {
    const glow = new T.OctahedronGeometry(0.26)
    const dots = []
    for (const [x, z] of trails[id]) {
      const y = elevation(id, x, z)
      const gem = new T.Mesh(glow, new T.MeshBasicMaterial({ color: 0xffec8e }))
      gem.position.set(x, y + 1.4, z)
      gem.scale.y = 1.9
      scene.add(gem)
      beacons.push({ gem, y })
      for (let i = 0; i < 85; i++) {
        const a = rand() * tau,
          r = rand() * 1.6
        dots.push(x + r * Math.cos(a), y + rand() * 2.6, z + r * Math.sin(a))
      }
    }
    for (let i = 0; i < (forest ? 650 : 140); i++) {
      const x = rand() * 42 - 21,
        z = rand() * 42 - 21
      dots.push(x, elevation(id, x, z) + rand() * 5, z)
    }
    const motes = new T.BufferGeometry()
    motes.setAttribute('position', new T.Float32BufferAttribute(dots, 3))
    sparks = new T.Points(
      motes,
      new T.PointsMaterial({
        size: forest ? 0.094 : 0.059,
        color: forest ? 0xffed8b : 0xfff7dc,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    sparks.material.onBeforeCompile = (s) => {
      s.uniforms.pulse = t
      s.vertexShader =
        'uniform float pulse;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        transformed.x+=.41*sin(position.z*3.+pulse*.67);
        transformed.y+=.31*sin(position.x*2.+pulse);`,
        )
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `diffuseColor.a*=1.-smoothstep(.06,.5,length(gl_PointCoord-.5));
         #include <opaque_fragment>`,
      )
    }
    scene.add(sparks)
    // A few moving lights lead away from the first note along each fork.
    guides = new T.Points(
      new T.BufferGeometry(),
      new T.PointsMaterial({
        size: 0.092,
        color: forest ? 0x80fbea : 0xffec93,
        transparent: true,
        opacity: 0.86,
      }),
    )
    guides.geometry.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array(36 * 3), 3),
    )
    guides.frustumCulled = false
    scene.add(guides)
  }
  // Fine snow at different depths gives a scale reference when looking up.
  let snow
  if (id === 3) {
    const flakes = new T.BufferGeometry(),
      particles = []
    for (let i = 0; i < 740; i++)
      particles.push(rand() * 36 - 18, rand() * 20 - 3, rand() * 36 - 18)
    flakes.setAttribute('position', new T.Float32BufferAttribute(particles, 3))
    snow = new T.Points(
      flakes,
      new T.PointsMaterial({
        size: 0.033,
        color: 0xe3f7ff,
        transparent: true,
        opacity: 0.74,
        depthWrite: false,
      }),
    )
    snow.material.onBeforeCompile = (shader) => {
      shader.uniforms.snowTime = t
      shader.vertexShader =
        'uniform float snowTime;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\ntransformed.y = mod(position.y + 3.0 - snowTime * 0.43, 20.0) - 3.0;',
        )
    }
    scene.add(snow)
  }
  return {
    scene,
    mark(mask) {
      if (guides) guides.userData.notes = mask
      beacons.forEach(({ gem }, i) => {
        gem.material.color.set(mask & (1 << i) ? 0x71fff0 : 0xffda51)
      })
    },
    animate(cam, clock, photo) {
      if (guides) {
        const mask = guides.userData.notes
        guides.visible = !!(mask & 1) && mask !== 7 && !photo
        if (guides.visible) {
          const pos = guides.geometry.attributes.position
          let count = 0
          for (const branch of [1, 2]) {
            if (mask & (1 << branch)) continue
            const [tx, tz] = trails[id][branch],
              start = trails[id][0][1]
            for (let i = 0; i < 18; i++) {
              const u = (i / 18 + clock * 0.12) % 1
              const x = u * tx,
                z = start + (tz - start) * u
              pos.setXYZ(
                count++,
                x,
                elevation(id, x, z) + 0.66 + 0.12 * Math.sin(u * 14 + clock),
                z,
              )
            }
          }
          guides.geometry.setDrawRange(0, count)
          pos.needsUpdate = true
        }
      }
      if (sails) sails.rotation.z = 0.4 + clock * 0.23
      for (const { gem, y } of beacons) {
        gem.visible = !photo
        gem.rotation.y = clock * 1.5
        gem.position.y = y + 1.42 + 0.17 * Math.sin(clock * 1.9)
      }
      t.value = clock
      sky.position.copy(cam.position)
      if (bank) bank.rotation.y = clock * 0.004
      if (snow) snow.position.x = Math.sin(clock * 0.27) * 1.2
      for (const { balloon, x, y } of balloons) {
        balloon.position.y = y + 0.42 * Math.sin(clock * 0.29 + x)
        balloon.position.x = x + 2.1 * Math.sin(clock * 0.058 + y)
      }
    },
    dispose() {
      const materials = new Set(),
        geometries = new Set()
      scene.traverse((o) => {
        if (o.isMesh || o.isPoints) {
          geometries.add(o.geometry)
          materials.add(o.material)
        }
      })
      for (const g of geometries) g.dispose()
      for (const m of materials) m.dispose()
    },
  }
}
