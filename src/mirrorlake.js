import { garden } from './island-art.js'
import { lakeEffects } from './lake-effects.js'
import { berth, surfaceY } from './islet.js'
import { soundscape } from './lake-audio.js'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Layered, three-dimensional shoreline. Sky and shore write display RGB in
// both passes, so the reflection doesn't acquire an extra gamma conversion.
function shores(scene, shared) {
  let seed = 713
  const rand = () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  const xyz = [],
    colors = []
  function point(x, y, z, hex, light = 1) {
    xyz.push(x, y, z)
    colors.push(
      ((hex >> 16) * light) / 255,
      (((hex >> 8) & 255) * light) / 255,
      ((hex & 255) * light) / 255,
    )
  }
  const circle = 2 * Math.PI
  for (let k = 0; k < 4; k++) {
    const radius = 42 + 13 * k
    const hue = [0x29253b, 0x543851, 0x975365, 0xd27a71][k]
    let prev
    for (let i = 0; i <= 256; i++) {
      const a = (i / 256) * circle,
        gap = 1 - Math.pow(Math.max(0, Math.cos(a + 0.11)), 11)
      const ridge =
        0.46 +
        0.26 * Math.sin(7 * a + k * 5) +
        0.14 * Math.sin(23 * a + k) +
        0.08 * Math.cos(51 * a) +
        0.06 * rand()
      const h = 0.45 + k * 0.57 + (4 + k * 6) * gap * ridge
      const r = radius + 2 * Math.sin(6 * a + k) + 0.8 * Math.cos(15 * a)
      const x = Math.sin(a) * r,
        z = -Math.cos(a) * r
      if (prev) {
        const [u, v, w] = prev
        point(u, 0, w, hue, 0.76)
        point(x, 0, z, hue, 0.76)
        point(x, h, z, hue)
        point(x, h, z, hue)
        point(u, v, w, hue)
        point(u, 0, w, hue, 0.76)
        if (k > 1 && h > 13) {
          point(u, v, w, 0xffb58b)
          point(x, h, z, 0xffdaae)
          point(x, h - 1.6 * rand(), z, 0xc77c85)
        }
      }
      prev = [x, h, z]
      if (k > 1 || gap < 0.15) continue
      for (let j = 0; j < 3; j++) {
        const theta = a + j * 0.0082
        const X = Math.sin(theta) * (r - 0.44),
          Z = -Math.cos(theta) * (r - 0.44)
        const size = (1.1 + rand() ** 2 * 6) * gap
        const dx = Math.cos(theta) * size * 0.16,
          dz = Math.sin(theta) * size * 0.16
        const c = k ? 0x573653 : 0x211f32
        for (let b = 0; b < 3; b++) {
          const s = 1 - b * 0.2,
            y = h * 0.81 + b * size * 0.23
          point(X - dx * s, y, Z - dz * s, c, 0.86)
          point(X + dx * s, y, Z + dz * s, c)
          point(X, y + size * 0.65, Z, c, 1.35)
        }
      }
    }
  }
  // A stilt house and a line of warm windows mirrored in the sheltered bay.
  function panel(x, y, z, w, h, c) {
    for (const [s, t] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 0],
      [1, 1],
      [-1, 1],
    ])
      point(x + (s * w) / 2, y + h * t, z, c)
  }
  for (const [x, z] of [
    [-18, -34],
    [25, -29],
    [2, 38],
  ]) {
    if (x === 25) {
      panel(x + 1.5, 0, z - 0.2, 2, 7.4, 0x422238)
      panel(x + 1.5, 5.6, z - 0.15, 0.51, 1.04, 0xffcb78)
      point(x + 0.03, 7.25, z, 0x241f31)
      point(x + 3, 7.25, z, 0x241f31)
      point(x + 1.5, 10.5, z, 0x482735)
    } else {
      panel(x + 4, 0.46, z, 6, 0.16, 0x261b2e)
      for (let i = 2; i <= 7; i += 2) panel(x + i, 0, z, 0.13, 1.1, 0x261b2e)
    }
    panel(x, 0.75, z, 5, 3.5, 0x452639)
    panel(x, 0.65, z + 0.1, 7, 0.25, 0x271f2c)
    for (let i = -3; i <= 3; i++) panel(x + i, 0, z, 0.15, 0.75, 0x251f32)
    point(x - 3.6, 4, z + 0.1, 0x221d30)
    point(x + 3.6, 4, z + 0.1, 0x221d30)
    point(x, 6.4, z + 0.1, 0x482735)
    for (const u of [-1.5, 0, 1.5]) {
      panel(x + u, 1.65, z + 0.1, 0.88, 1.38, 0xffad4b)
      panel(x + u, 1.65, z + 0.12, 0.07, 1.38, 0x422336)
      panel(x + u, 2.47, z + 0.12, 0.9, 0.08, 0x422336)
    }
  }
  // A small flock shares one moving silhouette mesh in both passes.
  const flight = [],
    wings = []
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 1.5,
      y = Math.abs(i - 5) * 0.45 + rand() * 0.64
    for (const side of [-1, 1]) {
      flight.push(
        x,
        y,
        0,
        x + side * 0.32,
        y + 0.19,
        0,
        x + side * 0.68,
        y + 0.06,
        0,
        x,
        y,
        0,
        x + side * 0.28,
        y + 0.08,
        0,
        x + side * 0.68,
        y + 0.06,
        0,
      )
      wings.push(0, 0.12, 0.32, 0, 0.12, 0.32)
    }
  }
  const flock = new T.BufferGeometry()
  flock.setAttribute('position', new T.Float32BufferAttribute(flight, 3))
  flock.setAttribute('wing', new T.Float32BufferAttribute(wings, 1))
  const birds = new T.Mesh(
    flock,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: shared,
      vertexShader: `attribute float wing;uniform float time;void main(){
      vec3 p=position;p.y+=wing*sin(time*4.6+position.x*.86)+.19*sin(position.x+time);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: 'void main(){gl_FragColor=vec4(.21,.125,.22,1.);}',
    }),
  )
  scene.add(birds)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('tint', new T.Float32BufferAttribute(colors, 3))
  scene.add(
    new T.Mesh(
      g,
      new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: shared,
        vertexShader: `attribute vec3 tint; varying vec3 shade;uniform float dawn,rain;
    void main(){
      float mist=clamp((dawn*.88+rain*.62)*smoothstep(4.,70.,distance(cameraPosition,position))*exp(-.066*position.y),0.,.92);
      shade=mix(tint,vec3(.81,.84,.89)-rain*.26,mist);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec3 shade; void main(){gl_FragColor=vec4(shade,1.);}`,
      }),
    ),
  )
  return birds
}

function dusk(scene, uniforms) {
  const sky = new T.Mesh(
    new T.SphereGeometry(108, 28, 16),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 ray;
    void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 ray; uniform sampler2D noiseMap; uniform float time,dawn,rain,resonance;uniform vec3 flare;
    void main(){
      vec3 n=normalize(ray); float y=max(0.,n.y);
      float d=length(n-normalize(vec3(-.118,.142,-1.)));
      vec2 p=n.xz*.24/(.21+y)+vec2(.0016,.00023)*time;
      float f=texture2D(noiseMap,p).r*.73+texture2D(noiseMap,p*2.91-.003*time).r*.27;
      float lip=texture2D(noiseMap,p+vec2(.004,.021)).r;
      float edge=clamp((f-lip)*5.,0.,1.);
      vec3 c=mix(vec3(1.,.58,.32),vec3(.64,.32,.54),smoothstep(.0,.39,y));
      c=mix(c,vec3(.065,.12,.32),smoothstep(.22,.86,y));
      vec3 lit=mix(vec3(1.,.54,.35),vec3(.25,.19,.4),smoothstep(.4,.72,f));
      lit+=vec3(1.,.51,.23)*edge*.78*exp(-d*1.6);
      c=mix(c,lit,smoothstep(.39,.56,f)*smoothstep(.025,.18,y));
      c+=vec3(1.,.65,.25)*(.53*exp(-d*3.)+.47*exp(-d*10.));
      c=mix(c,vec3(1.,1.,.82),1.-smoothstep(.046,.049,d));
      vec3 morning=mix(vec3(1.,.86,.74),vec3(.23,.58,.78),smoothstep(.0,.52,y));
      morning=mix(morning,vec3(.88,.87,.93)+edge*.18,smoothstep(.39,.58,f)*smoothstep(.03,.3,y));
      morning+=vec3(.37,.17,.085)*exp(-d*4.);
      morning=mix(morning,vec3(1.,1.,.94),1.-smoothstep(.039,.044,d));
      c=mix(c,morning,dawn);
      c=mix(c,mix(vec3(.61,.66,.71),vec3(.12,.16,.28),smoothstep(.0,.54,y)+.4*(f-.4)),rain*.83);
      if(resonance>.001){
        float arc=y-.28-.09*sin(n.x*6.+n.z*5.+time*.51)-.035*cos(18.*n.x-time*.63);
        float bands=texture2D(noiseMap,vec2(n.x*4.+n.z*2.+time*.09,y*.38)).r;
        vec3 aura=mix(flare,vec3(.11,.89,.95),smoothstep(.0,.27,arc));
        c+=aura*exp(-abs(arc)*6.5)*smoothstep(-.082,.02,arc)*resonance*(.12+bands*2.1);
      }
      gl_FragColor=vec4(c,1.);
    }`,
    }),
  )
  sky.renderOrder = 5
  scene.add(sky)
  return sky
}
function skiff(scene) {
  const boat = new T.Group()
  scene.add(boat)
  const wood = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  })
  const pieces = []
  function box(x, y, z, w, h, d, c, angle = 0) {
    const g = new T.BoxGeometry(w, h, d).rotateY(angle).translate(x, y, z)
    const col = new T.Color(c),
      rgb = []
    for (let i = 0; i < 24; i++) rgb.push(col.r, col.g, col.b)
    g.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
    pieces.push(g)
  }
  function finish(parent) {
    parent.add(new T.Mesh(mergeGeometries(pieces), wood))
    pieces.length = 0
  }
  for (let i = 0; i < 15; i++) {
    const z = (i - 7) * 0.266
    box(
      0,
      0.068,
      z,
      1.49 * (1 - 0.78 * (z / 2.12) ** 2),
      0.1,
      0.262,
      i % 2 ? 0x99542f : 0x78422c,
    )
  }
  for (const side of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const width = (z) =>
        side * (0.71 + k * 0.055) * (1 - 0.93 * (z / 2.12) ** 2)
      for (let i = 0; i < 12; i++) {
        const z = (i - 6) * 0.35,
          a = width(z),
          b = width(z + 0.35)
        box(
          (a + b) / 2,
          k * 0.114 - 0.05 + 0.042 * (z + 0.175) ** 2,
          z + 0.175,
          k === 4 ? 0.12 : 0.09,
          0.146,
          Math.hypot(0.35, a - b) + 0.026,
          [0x402331, 0x663427, 0x934125, 0x944928, 0xde9947][k],
          Math.atan2(b - a, 0.35),
        )
      }
    }
  }
  for (const s of [-1, 1]) box(0, 0.39, s * 2.08, 0.21, 0.55, 0.14, 0x703320)
  box(0, 0.37, 0.32, 1.7, 0.1, 0.4, 0xc48047)
  box(0, 0.41, -1.32, 1.06, 0.1, 0.36, 0xa25e32)
  // The brass lantern on the prow is a visual heading reference.
  for (const y of [0.5, 0.83]) box(0, y, -1.46, 0.22, 0.05, 0.22, 0x492836)
  for (const s of [-1, 1])
    box(s * 0.078, 0.67, -1.38, 0.022, 0.33, 0.025, 0x422030)
  finish(boat)
  const lamp = new T.Mesh(
    new T.BoxGeometry(0.16, 0.28, 0.15),
    new T.MeshBasicMaterial({ color: 0xffcf69 }),
  )
  lamp.position.set(0, 0.665, -1.46)
  boat.add(lamp)
  const oars = []
  for (const s of [-1, 1]) {
    const oar = new T.Group()
    boat.add(oar)
    oar.position.set(0.83 * s, 0.53, -0.08)
    box(0.61 * s, 0, 0, 2.34, 0.061, 0.065, 0xd19856)
    box(1.62 * s, 0, 0, 0.66, 0.083, 0.22, 0xa44b2a)
    box(1.48 * s, 0, 0, 0.078, 0.086, 0.224, 0xffc462)
    finish(oar)
    oars.push(oar)
  }
  return { boat, oars }
}

function surface(scene, shared) {
  const target = new T.WebGLRenderTarget(384, 224)
  const matrix = new T.Matrix4(),
    origin = new T.Vector3(),
    trail = new T.Vector3()
  const water = new T.Mesh(
    new T.PlaneGeometry(146, 146).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: {
        ...shared,
        reflection: { value: target.texture },
        project: { value: matrix },
        origin: { value: origin },
        trail: { value: trail },
      },
      vertexShader: `varying vec3 pos; varying vec4 lookup; uniform mat4 project;
      void main(){pos=position;lookup=project*vec4(position,1.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D reflection, noiseMap;uniform float time;
      uniform vec3 origin,trail,flare;uniform vec4 impact;uniform float rain,dawn,hullShadow;
      varying vec3 pos;varying vec4 lookup;
      void main(){
        vec3 eye=normalize(cameraPosition-pos);
        vec2 uv=lookup.xy/lookup.w*.5+.5;
        vec2 p=pos.xz;
        float a=texture2D(noiseMap,p*vec2(.084,.59)+time*vec2(.006,.037)).r;
        float b=texture2D(noiseMap,p*vec2(.18,.34)+time*vec2(-.026,.041)).r;
        vec2 v=p-origin.xz; float along=dot(v,trail.xy), side=abs(dot(v,vec2(trail.y,-trail.x)));
        float wake=max(0.,1.-abs(side-.83-.21*along)*3.5)*smoothstep(-1.,2.,along)*(1.-smoothstep(2.,10.,along))*trail.z;
        float ripple=(a+b-.91)*.058+wake*.035*sin(along*12.-time*8.);
        float rings=0.;
        if(rain>.01){
          vec2 q=p*1.75;
          vec3 hash=fract(floor(q).xyx*vec3(.1031,.103,.0973));
          hash+=dot(hash,hash.yzx+33.33);
          float seed=fract((hash.x+hash.y)*hash.z);
          float phase=fract(time*1.65+seed);
          float dist=length(fract(q)-.5+.26*(hash.xy-floor(hash.xy)-.5))-phase*.345;
          rings=(1.-smoothstep(.0,.058,abs(dist)))*(1.-phase)*(1.-smoothstep(3.,19.,distance(pos,cameraPosition)));
          ripple+=rain*((b-.45)*.052+rings*.027);
        }
        float delta=length(p-impact.xy);
        float magic=impact.z<1.7?(1.-smoothstep(.01,.4,abs(delta-4.*impact.z)))*(1.-smoothstep(.12,1.7,impact.z)):0.;
        ripple+=magic*.08;
        uv+=vec2((b-.45)*.014,ripple)*(.32+.68*min(1.,eye.y*7.));
        vec3 sky=texture2D(reflection,clamp(uv,.001,.999)).rgb;
        float fresnel=1.-smoothstep(.02,1.,eye.y);
        vec3 lake=mix(vec3(.055,.127,.205),vec3(.31,.19,.32),a);
        vec3 col=mix(lake,sky,.28+.61*fresnel);
        float line=max(0.,1.-abs(eye.x-.116+(b-.47)*.19)*9.);
        float glint=line*line*smoothstep(.49,.65,a+.19*b)*smoothstep(.0,.08,eye.y)*fresnel;
        col+=vec3(1.,.62,.23)*glint*.76+vec3(.37,.27,.18)*wake*smoothstep(.28,.59,b)*(.4+.46*sin(along*8.-time*5.+a*15.));
        col+=vec3(.5,.64,.75)*rings*rain*.57;
        float haze=(dawn*.62+rain*.39)*smoothstep(5.,48.,distance(pos,cameraPosition));
        col=mix(col,vec3(.84,.86,.91)-rain*.28,haze);
        if(impact.w==1.)col=mix(col,vec3(.38,.87,1.),.79*(1.-smoothstep(2.7,3.5,delta))*(1.-smoothstep(.8,3.,impact.z)));
        col+=magic*flare;
        float shade=hullShadow*(1.-smoothstep(.65,1.35,length(vec2(side,along*.46))));
        gl_FragColor=vec4(col*(1.-shade*abs(trail.z+1.)*.16),1.);
      }`,
    }),
  )
  scene.add(water)
  const mirror = new T.PerspectiveCamera(),
    prev = new T.Matrix4(),
    previousPosition = new T.Vector3(),
    previousRotation = new T.Quaternion()
  let last = -Infinity,
    weather = -1
  function reflect(renderer, cam, sky, boat, hero, v, clock, photo, low) {
    shared.hullShadow.value = boat.visible ? 1 : 0
    origin.set(v.x, 0, v.z)
    trail.set(
      Math.sin(v.heading),
      Math.cos(v.heading),
      Math.min(1, Math.hypot(v.vx, v.vz) * 0.27),
    )
    const width = photo
      ? Math.max(1, Math.min(1280, Math.ceil(renderer.domElement.width * 0.74)))
      : low
        ? 320
        : 640
    const height = Math.max(1, Math.round(width / Math.max(0.7, cam.aspect)))
    cam.updateMatrixWorld()
    // Overscan lets the previous projection remain valid through small turns.
    const palette =
      shared.rain.value + 2 * shared.dawn.value + 4 * +hero.visible
    if (
      weather === palette &&
      width === target.width &&
      height === target.height &&
      prev.equals(cam.projectionMatrix) &&
      clock - last < (low ? 0.32 : 0.12) &&
      previousRotation.angleTo(cam.quaternion) <
        Math.min(0.055, cam.fov * 0.001 * cam.aspect) &&
      previousPosition.distanceToSquared(cam.position) < 0.42
    )
      return
    last = clock
    weather = palette
    prev.copy(cam.projectionMatrix)
    target.setSize(width, height)
    previousPosition.copy(cam.position)
    previousRotation.copy(cam.quaternion)
    mirror.position.copy(cam.position)
    mirror.position.y *= -1
    mirror.rotation.set(-cam.rotation.x, cam.rotation.y, 0, 'YXZ')
    mirror.projectionMatrix.copy(cam.projectionMatrix)
    mirror.projectionMatrix.elements[0] *= 0.84
    mirror.projectionMatrix.elements[5] *= 0.84
    mirror.projectionMatrix.elements[9] *= -1
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    mirror.updateMatrixWorld()
    matrix.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    const before = renderer.getRenderTarget(),
      show = boat.visible,
      person = hero.visible
    boat.visible = person || !!v.moored
    hero.visible = person && photo
    water.visible = false
    sky.position.copy(mirror.position)

    try {
      renderer.setRenderTarget(target)
      renderer.render(scene, mirror)
    } finally {
      renderer.setRenderTarget(before)
      boat.visible = show
      hero.visible = person
      water.visible = true
      sky.position.copy(cam.position)
    }
  }

  return { reflect, dispose: () => target.dispose() }
}
export function mirrorlake(noise) {
  const scene = new T.Scene()
  const shared = {
    time: { value: 0 },
    noiseMap: { value: noise },
    dawn: { value: 0 },
    rain: { value: 0 },
    hullShadow: { value: 1 },
    resonance: { value: 0 },
    impact: { value: new T.Vector4(0, 0, 10, 0) },
    flare: { value: new T.Color() },
  }
  const isle = garden(scene)
  const fx = lakeEffects(scene, shared, isle)
  let audio,
    mirrorTime = 0
  const fog = new T.FogExp2(0xced8ee, 0)
  scene.fog = fog
  const sky = dusk(scene, shared)
  const birds = shores(scene, shared)
  const { boat, oars } = skiff(scene)
  const water = surface(scene, shared)
  const light = new T.DirectionalLight(0xffba7c, 2.65)
  light.position.set(-4, 4, -9)
  scene.add(light, new T.HemisphereLight(0xffe0ca, 0x846da9, 1.48))
  return {
    scene,
    avoid: isle.avoid,
    cast(cam, kind, x, y) {
      const hit = fx.cast(cam, kind, x, y)
      if (hit === 'chime') shared.resonance.value = 1
      if (hit) audio?.cast(kind, hit === 'chime')
      return hit
    },
    quiet() {
      audio?.quiet()
    },
    listen(ctx, v, settings) {
      if (!ctx) {
        audio?.dispose()
        audio = null
        return
      }
      audio ??= soundscape(ctx)
      audio.update(v, settings.dawn, settings.rain)
    },
    draw(
      renderer,
      cam,
      hero,
      v,
      clock,
      dt,
      yaw,
      pitch,
      photo,
      third,
      low,
      watching,
      settings,
      calm,
    ) {
      const dawn = +settings.dawn,
        wet = +settings.rain
      shared.dawn.value = dawn
      shared.rain.value = wet
      fog.density = 0.024 * dawn + 0.018 * wet
      fog.color.set(wet ? 0x8292ab : 0xede1dc)
      light.color.set(wet ? 0xb1c6f1 : dawn ? 0xffe3c5 : 0xffba7c)
      light.intensity = wet ? 1.2 : 2.65
      shared.resonance.value = Math.max(0, shared.resonance.value - dt * 0.072)
      fx.update(dt, low, calm, renderer.domElement.height)
      mirrorTime += dt
      const flight = clock * 0.034 + 0.28
      birds.position.set(
        Math.sin(flight) * 36,
        7.8 + Math.sin(clock * 0.28),
        -Math.cos(flight) * 36,
      )
      birds.rotation.y = -flight
      const bob = 0.024 * Math.sin(clock * 1.5)
      const show = v.ashore || !photo || third
      const hull = v.ashore
        ? {
            ...berth,
            moored: true,
            heading: Math.PI - Math.atan2(0.6, 0.8),
            vx: 0,
            vz: 0,
          }
        : v
      boat.visible = show
      boat.position.set(hull.x, bob, hull.z)
      boat.rotation.set(
        0.009 * Math.sin(clock * 1.9),
        hull.heading,
        0.015 * Math.sin(clock * 1.24),
        'YXZ',
      )
      for (let i = 0; i < 2; i++) {
        const s = i * 2 - 1,
          oar = oars[i]
        const paddle = v.effort * Math.sin(v.cycle)
        oar.rotation.set(
          0,
          s * 0.47 * paddle,
          -s * (0.18 + 0.17 * v.effort * Math.cos(v.cycle)),
          'YXZ',
        )
      }
      hero.root.visible = third
      hero.shadow.visible = false
      if (v.ashore && third) hero.pose(clock, dt, v, yaw + Math.PI)
      else if (third) {
        hero.pose(
          clock,
          dt,
          {
            x: v.x + 0.32 * Math.sin(v.heading),
            z: v.z + 0.32 * Math.cos(v.heading),
            y: bob + 0.44,
            vx: 0,
            vz: 0,
          },
          v.heading + Math.PI,
          0,
          0,
          'row',
          v.effort * Math.sin(v.cycle),
        )
      }
      const d = watching ? 6.7 : third ? 5.35 : 0.49
      const angle = third
        ? Math.max(0.038, Math.min(pitch + 0.12, 1.26))
        : pitch
      const turn = third ? yaw : v.heading
      cam.position.set(
        v.x + d * Math.sin(turn) * (third ? Math.cos(angle) : 1),
        third ? 1.06 + d * Math.sin(angle) : 1.14 + bob,
        v.z + d * Math.cos(turn) * (third ? Math.cos(angle) : 1),
      )
      cam.rotation.set(-angle, yaw, 0, 'YXZ')
      if (v.ashore) {
        const dist = third ? 3.25 : 0,
          tilt = third ? angle : pitch
        const x = v.x + dist * Math.sin(yaw) * Math.cos(tilt),
          z = v.z + dist * Math.cos(yaw) * Math.cos(tilt)
        cam.position.set(
          x,
          Math.max(
            surfaceY(x, z) + 0.38,
            v.y + (third ? 1.17 : 1.56) + dist * Math.sin(tilt),
          ),
          z,
        )
        cam.rotation.set(-tilt, yaw, 0, 'YXZ')
      }
      sky.position.copy(cam.position)
      shared.time.value = clock
      fx.effects.visible = false
      water.reflect(
        renderer,
        cam,
        sky,
        boat,
        hero.root,
        hull,
        mirrorTime,
        photo,
        low,
      )
      fx.effects.visible = true
      renderer.render(scene, cam)
    },
    dispose() {
      audio?.dispose()
      water.dispose()
      const materials = new Set()
      scene.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
        if (o.geometry) {
          o.geometry.dispose()
          materials.add(o.material)
        }
      })
      for (const m of materials) m.dispose()
    },
  }
}
