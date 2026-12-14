import * as T from 'three'
import { person } from './actors.js'

// Paint the distant layers once. Both the sky and the lake sample this atlas.
function horizon(night, random) {
  const canvas = document.createElement('canvas')
  canvas.width = 2400
  canvas.height = 780
  const c = canvas.getContext('2d')
  const grad = c.createLinearGradient(0, 0, 0, 780)
  const colors = night
    ? ['#050e27', '#192856', '#42578e', '#6493ab', '#ffb88a']
    : ['#364777', '#986084', '#ec8071', '#ffc274', '#ffeeba']
  colors.forEach((v, i) => grad.addColorStop([0, 0.36, 0.63, 0.84, 1][i], v))
  c.fillStyle = grad
  c.fillRect(0, 0, 2400, 780)
  const glow = (x, y, r, color) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, color.slice(0, 7) + '00')
    c.fillStyle = g
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  c.globalCompositeOperation = 'lighter'
  if (night) {
    for (let i = 0; i < 12500; i++) {
      const y = random() * 730,
        x =
          i < 4500
            ? random() * 2400
            : 800 + y * 0.92 + (random() + random() + random() - 1.5) * 340
      const r = random() ** 6 * 1.5 + 0.32
      c.globalAlpha = random() * (1 - y / 800)
      if (i % 11 === 0) glow(x, y, 48, '#927ab40c')
      if (r > 1.67) glow(x, y, 9, '#87cbffac')
      c.fillStyle = '#fffadd'
      c.beginPath()
      c.arc(x, y, r, 0, Math.PI * 2)
      c.fill()
    }
  } else {
    for (let i = 0; i < 47; i++) {
      const x = random() * 2400,
        y = random() * 550 + 50,
        w = random() * 300 + 40
      c.globalAlpha = 0.018 + random() * 0.034
      c.fillStyle = '#ff9d75'
      for (let j = 0; j < 18; j++) {
        const u = random()
        c.beginPath()
        c.ellipse(
          x + u * w,
          y - 12 * u + random() * 9,
          random() * w * 0.4 + 14,
          random() * 7 + 1,
          -0.036,
          0,
          Math.PI * 2,
        )
        c.fill()
      }
    }
  }
  c.globalAlpha = 1
  const sy = night ? 302 : 605
  glow(1200, sy, night ? 250 : 545, night ? '#679bed86' : '#ff9618d0')
  glow(1200, sy, 125, night ? '#87bdff99' : '#ffca45ed')
  c.globalCompositeOperation = 'source-over'
  c.fillStyle = night ? '#e1f5ff' : '#ffffe4'
  c.beginPath()
  c.arc(1200, sy, night ? 36 : 54, 0, Math.PI * 2)
  c.fill()
  if (night) {
    c.save()
    c.clip()
    for (let i = 0; i < 90; i++)
      glow(
        1200 + random() * 80 - 40,
        sy + random() * 80 - 40,
        random() * 13,
        '#679acf42',
      )
    c.restore()
  }
  const hills = night
    ? ['#495381', '#343d69', '#212f52', '#142440', '#0b192d']
    : ['#e5997d', '#b97270', '#895669', '#543e58', '#2a263e']
  hills.forEach((color, i) => {
    const mist = c.createLinearGradient(0, 570, 0, 780)
    mist.addColorStop(0, color)
    mist.addColorStop(
      1,
      new T.Color(color)
        .lerp(new T.Color(night ? 0x7089b8 : 0xffbc90), 0.12)
        .getStyle(),
    )
    c.fillStyle = mist
    let jitter = 0
    for (let x = 0; x < 2400; x++) {
      const d = Math.abs(x - 1200)
      jitter = 0.91 * jitter + (random() - 0.5) * 5
      let h =
        665 +
        i * 30 -
        Math.min(1, d / 660) *
          (130 +
            52 * Math.sin(x * 0.012 + i * 4) +
            23 * Math.cos(x * 0.031 + i) +
            10 * Math.sin(x * 0.088)) +
        jitter
      h += i * 10 * Math.sin(x * 0.006 + i)
      c.fillRect(x, h, 1, 800)
      if (i > 1 && random() < 0.55) {
        const t = random() * i * i * 1.8
        c.beginPath()
        c.moveTo(x, h - t)
        c.lineTo(x - t * 0.19, h + 6)
        c.lineTo(x + t * 0.19, h + 6)
        c.fill()
      }
    }
  })
  const texture = new T.CanvasTexture(canvas)
  return texture
}

export function overlook(renderer, style, night) {
  let seed = 43
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(45, 1, 0.05, 40)
  const hero = person(scene, false, { ...style, resting: true })
  hero.shadow.visible = false
  const sky = horizon(night, random)
  const uniforms = {
    sky: { value: sky },
    clockTime: { value: 0 },
    aspect: { value: 1 },
    night: { value: night },
  }
  const backdrop = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthWrite: false,
      depthTest: false,
      vertexShader:
        'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: `
 uniform sampler2D sky;
 uniform float clockTime,aspect;
 uniform bool night;
 varying vec2 v;
 float hash(vec2 p){
 vec3 q=fract(p.xyx*.1031);
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
 }
 void main(){
 float t=clockTime;
 float x=(v.x-.67)*min(aspect,2.35);
 float y=v.y-.42;
 vec2 uv=vec2(.5+x*.54,abs(y)*1.72);
 float spark=0.;
 if(y<0.){
 float d=-y;
 vec2 p=vec2(x*85.,y*580.)/(.65+d*1.1);
 p.x+=t*.38;
 vec2 cell=floor(p);
 vec2 f=smoothstep(vec2(0.),vec2(1.),fract(p));
 float r=mix(mix(hash(cell),hash(cell+vec2(1.,0.)),f.x),mix(hash(cell+vec2(0.,1.)),hash(cell+vec2(1.)),f.x),f.y);
 float wave=sin(17.*r+p.y*2.+t*1.45);
 uv+=vec2((r-.5)*(.008+d*.24),(.003+d*.09)*wave);
 spark=exp(-abs(x)*16.)*smoothstep(.53,.99,wave)*r;
 }
 vec3 col=texture2D(sky,uv).rgb;
 if(y<0.) col=col*vec3(.83,.86,.96)*(1.+y*1.75)+spark*(night?vec3(.56,.8,1.):vec3(1.,.81,.35));
 else if(night && abs(x)>.07) col*=1.+.12*sin(740.*x+410.*y+t*2.)*smoothstep(.65,1.,col.b);
 gl_FragColor=vec4(col,1.);
 }`,
    }),
  )
  backdrop.frustumCulled = false
  backdrop.renderOrder = -100
  scene.add(backdrop)
  const light = new T.DirectionalLight(
    night ? 0x99bcff : 0xffb161,
    night ? 2.6 : 4.7,
  )
  light.position.set(4, 2, -5)
  scene.add(
    light,
    new T.HemisphereLight(
      night ? 0x9ab5fe : 0xffc79b,
      0x755673,
      night ? 0.72 : 1.16,
    ),
  )
  const verts = [],
    colors = []
  const high = (x, z) =>
    -0.04 + 0.055 * Math.sin(x * 1.7 + z) + 0.045 * Math.cos(x * 2 - z)
  function triangle(a, b, c, base, tip) {
    verts.push(...a, ...b, ...c)
    colors.push(...base, ...base, ...tip)
  }
  const dark = new T.Color(night ? 0x081323 : 0x1d1921).toArray()
  for (let i = 0; i < 150; i++) {
    const x = i * 0.1 - 7.5,
      z = -1 + 0.46 * Math.cos(x * 1.8)
    triangle(
      [x, high(x, z) - 0.06, z],
      [x + 0.22, high(x + 0.22, z) - 0.06, z],
      [x, 0, 6],
      dark,
      dark,
    )
    for (let j = 0; j < 50; j++) {
      const a = x + random() * 0.12,
        b = z + random() * 3,
        h = high(a, b),
        l = 0.04 + random() ** 3 * 0.3,
        w = 0.003 + random() * 0.009
      const tip = new T.Color(
        night ? 0x345478 : random() < 0.24 ? 0xe09548 : 0x807445,
      )
        .multiplyScalar(random() * 0.95 + 0.1)
        .toArray()
      const k = a + 0.07 * Math.sin(a * 4 + b * 2) * l * 5
      triangle(
        [a - w, h - 0.12, b],
        [a + w, h - 0.12, b],
        [k, h + l, b],
        dark,
        tip,
      )
      if (j % 8 === 0)
        triangle(
          [k - 0.012, h + l - 0.05, b],
          [k + 0.012, h + l - 0.05, b],
          [k + 0.023, h + l + 0.036, b],
          tip,
          tip,
        )
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  const grass = new T.Mesh(
    geo,
    new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  scene.add(grass)
  const motes = new T.BufferGeometry(),
    dust = new Float32Array(96)
  for (let i = 0; i < 96; i += 3) {
    dust[i] = random() * 8 - 4
    dust[i + 1] = random() * 1.4
    dust[i + 2] = random() * 3 - 1
  }
  motes.setAttribute('position', new T.BufferAttribute(dust, 3))
  const flies = new T.Points(
    motes,
    new T.PointsMaterial({
      color: 0xffda77,
      size: 0.019,
      transparent: true,
      opacity: 0.68,
    }),
  )
  scene.add(flies)
  let time = 0
  return {
    draw(dt) {
      time += dt
      camera.aspect = innerWidth / innerHeight
      uniforms.aspect.value = camera.aspect
      uniforms.clockTime.value = time
      camera.position.set(0, 1.12, 4.65 + 0.08 * Math.cos(time * 0.18))
      camera.updateProjectionMatrix()
      hero.pose(
        time,
        dt,
        { x: -0.61 * camera.aspect, y: 0, z: 0, vx: 0, vz: 0 },
        2.66,
      )
      flies.position.set(0.14 * Math.sin(time), 0.12 * Math.sin(time * 0.7), 0)
      flies.material.opacity = 0.46 + 0.23 * Math.sin(time * 1.4)
      renderer.info.reset()
      renderer.render(scene, camera)
    },
    dispose() {
      hero.dispose()
      for (const mesh of [backdrop, grass, flies]) {
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
      sky.dispose()
    },
  }
}
