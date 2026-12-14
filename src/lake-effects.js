import * as T from 'three'
import { surfaceY } from './islet.js'

const colors = [0xff6423, 0x50ecff, 0xba83ff, 0x54ffb7]

export function lakeEffects(scene, shared, garden) {
  const effects = new T.Group()
  scene.add(effects)
  const drops = []
  for (let i = 0; i < 1100; i++) {
    const x = Math.random() * 30 - 15,
      y = Math.random() * 15,
      z = Math.random() * 30 - 15
    drops.push(x, y, z, x, y, z)
  }
  const sheet = new T.BufferGeometry()
  sheet.setAttribute('position', new T.Float32BufferAttribute(drops, 3))
  const rain = new T.LineSegments(
    sheet,
    new T.ShaderMaterial({
      uniforms: shared,
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float time; varying float alpha;
    void main(){
      vec3 p=position; float top=float(gl_VertexID%2);
      p.y=mod(p.y-time*11.,15.);
      p.x+=.68*sin(time*.76)-.14*p.y;
      p.xz=mod(p.xz-cameraPosition.xz+15.,30.)-15.+cameraPosition.xz;
      p.xy+=top*vec2(-.118,.4);
      alpha=(.38-.3*top)*(1.-smoothstep(10.,16.,distance(p,cameraPosition)));
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
      fragmentShader: `varying float alpha;void main(){gl_FragColor=vec4(.85,.94,1.,alpha);}`,
    }),
  )
  rain.frustumCulled = false
  effects.add(rain)
  const max = 320
  const sparks = new T.BufferGeometry()
  const seeds = []
  for (let i = 0; i < max; i++)
    seeds.push(Math.random() * Math.PI * 2, Math.random(), Math.random())
  sparks.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  const pool = []
  for (let i = 0; i < 3; i++) {
    const origin = new T.Group()
    effects.add(origin)
    const u = {
      life: { value: 2 },
      type: { value: 0 },
      tint: { value: new T.Color() },
      pixels: { value: 480 },
      calm: { value: 0 },
    }
    const particles = new T.Points(
      sparks,
      new T.ShaderMaterial({
        uniforms: u,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `uniform float life,pixels,calm; uniform int type; varying float glow;
      void main(){
        float f=life,r=position.y,j=position.z,a=position.x;
        float d=(.5+r*3.7)*(1.-exp(-5.*f));
        float h=.1+f*(6.+j*8.)-f*f*11.;
        if(type==0){a+=f*3.;h+=f*2.;d*=.72;}
        if(type==1){h*=.53;d*=.88;}
        if(type==2){h+=sin(a*3.+f*6.)*f;d*=.86;}
        if(type==3){a+=f*7.+j;h=.14+f*(2.+j*4.);d=(.65+2.2*r)*(.25+f);}
        vec4 p=modelViewMatrix*vec4(vec3(sin(a)*d,h,cos(a)*d)*(1.-.48*calm),1.);
        glow=(1.-smoothstep(.35,1.47,f))*(.38+.62*j)*smoothstep(-.04,.14,h);
        gl_PointSize=clamp(pixels*(.035+.19*r)/max(1.,-p.z),1.,40.);
        gl_Position=projectionMatrix*p;
      }`,
        fragmentShader: `uniform vec3 tint; varying float glow;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(mix(tint,vec3(1.),.72*(1.-smoothstep(.0,.32,r))),glow*pow(max(0.,1.-r),2.));
      }`,
      }),
    )
    particles.frustumCulled = false
    origin.add(particles)
    const ring = new T.Mesh(
      new T.RingGeometry(0.63, 1, 72),
      new T.ShaderMaterial({
        uniforms: u,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        vertexShader: `varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `uniform vec3 tint;uniform float life;varying vec2 p;void main(){
        float a=atan(p.x,p.y),r=length(p);
        float l=.024/(.016+abs(r-.88+.018*sin(a*18.+life*5.)));
        l+=step(.74,cos(a*36.))*.35*smoothstep(.7,.9,r);
        gl_FragColor=vec4(tint,min(1.,l)*(1.-smoothstep(.17,1.14,life)));
      }`,
      }),
    )
    ring.rotation.x = -Math.PI / 2
    origin.add(ring)
    const verts = []
    for (let j = 0; j < 3; j++)
      for (let n = 0; n < 44; n++) {
        for (const [step, edge] of [
          [0, 0],
          [0, 1],
          [1, 1],
          [0, 0],
          [1, 1],
          [1, 0],
        ])
          verts.push((n + step) / 44, edge, j * 2.0944)
      }
    const strand = new T.BufferGeometry()
    strand.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    const spiral = new T.Mesh(
      strand,
      new T.ShaderMaterial({
        uniforms: u,
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `uniform float life,calm;uniform int type;varying vec2 coord;
        void main(){
          float s=position.x;coord=position.xy;
          float a=s*7.+position.z+life*(7.-5.*calm);
          float d=type==3?.36+2.45*s:1.85-1.36*s;
          float r=d*min(1.,life*6.)+.16*position.y;
          float h=(type==3?4.1:3.4)*s+.26*position.y;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(a)*r,h,sin(a)*r,1.);
        }`,
        fragmentShader: `uniform float life;uniform vec3 tint;varying vec2 coord;
        void main(){
          float f=sin(coord.y*3.14159);
          gl_FragColor=vec4(tint+vec3(.4*f*f*f),f*sin(coord.x*3.14159)*(1.-smoothstep(.45,1.4,life)));
        }`,
      }),
    )
    spiral.frustumCulled = false
    origin.add(spiral)
    const shard = new T.InstancedMesh(
      new T.OctahedronGeometry(1),
      new T.MeshLambertMaterial({
        flatShading: true,
        transparent: true,
        emissiveIntensity: 0.26,
      }),
      24,
    )
    shard.frustumCulled = false
    origin.add(shard)
    const boltGeo = new T.BufferGeometry(),
      bolt = []
    for (let j = 0; j < 4; j++) {
      let last = [0, 0, 0]
      for (let k = 1; k <= 18; k++) {
        const x = (Math.random() - 0.5) * 0.97 + Math.sin(j * 2.5) * 0.095 * k,
          y = k * 0.69,
          z = (Math.random() - 0.5) * 0.98 + Math.cos(j * 2.5) * 0.12 * k
        const w = 0.105 * (1 - k / 22)
        const [u, v, b] = last
        bolt.push(
          u - w,
          v,
          b,
          u + w,
          v,
          b,
          x + w,
          y,
          z,
          x + w,
          y,
          z,
          u - w,
          v,
          b,
          x - w,
          y,
          z,
        )
        last = [x, y, z]
      }
    }
    boltGeo.setAttribute('position', new T.Float32BufferAttribute(bolt, 3))
    const lightning = new T.Mesh(
      boltGeo,
      new T.MeshBasicMaterial({
        color: 0xe1bbff,
        side: T.DoubleSide,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    origin.add(lightning)
    origin.visible = false
    pool.push({ u, origin, ring, lightning, shard, spiral })
  }
  const dummy = new T.Object3D()
  let index = 0,
    elapsed = 10
  function cast(cam, kind, x = 0, y = 0) {
    if (elapsed < 0.22) return false
    elapsed = 0
    cam.updateMatrixWorld()
    const dir = new T.Vector3(x, y, 0.5)
      .unproject(cam)
      .sub(cam.position)
      .normalize()
    const point = new T.Vector3()
    for (let t = 2.6; t <= 22; t += 0.2) {
      point.copy(cam.position).addScaledVector(dir, t)
      if (garden.contact(point) || point.y <= surfaceY(point.x, point.z) + 0.18)
        break
    }
    point.y = surfaceY(point.x, point.z) + 0.105
    // Heat and lightning shatter a nearby frozen formation.
    if (kind === 0 || kind === 2)
      for (const other of pool) {
        if (
          other.origin.visible &&
          other.u.type.value === 1 &&
          other.origin.position.distanceTo(point) < 4
        ) {
          other.u.type.value = 2
          other.u.life.value = 0.28
        }
      }
    const fx = pool[index++ % pool.length]
    fx.origin.position.copy(point)
    fx.origin.visible = true
    fx.u.life.value = 0
    fx.u.tint.value.set(colors[kind])
    fx.u.type.value = kind
    fx.shard.material.color.set(colors[kind])
    fx.shard.material.emissive.set(colors[kind])
    shared.impact.value.set(point.x, point.z, 0, kind)
    shared.flare.value.copy(fx.u.tint.value)
    garden.hit(point.x, point.z, kind)
    return Math.hypot(point.x - 10.2, point.z + 16.6) < 4 ? 'chime' : 'cast'
  }
  return {
    cast,
    effects,
    update(dt, low, calm, height) {
      elapsed += dt
      garden.update(dt, calm)
      shared.impact.value.z = Math.min(5, elapsed)
      rain.visible = shared.rain.value > 0.5 && !calm
      sheet.setDrawRange(0, low ? 760 : 2200)
      sparks.setDrawRange(0, low ? 145 : 320)
      for (const { u, origin, ring, lightning, shard, spiral } of pool) {
        if (!origin.visible) continue
        u.life.value += dt
        const t = u.life.value,
          k = u.type.value
        if (t > (k === 1 ? 3 : 1.55)) {
          origin.visible = false
          continue
        }
        u.pixels.value = height
        u.calm.value = calm ? 1 : 0
        ring.scale.setScalar(0.32 + 3.9 * (1 - Math.exp(-t * 4)))
        ring.visible = t < 1.13
        spiral.visible = (k === 0 || k === 3) && t < 1.4
        lightning.visible = k === 2 && t < 0.62
        lightning.rotation.y = t * 0.8
        lightning.material.opacity =
          (calm ? 0.38 : 1) * Math.max(0, 1 - t / 0.62)
        shard.material.opacity = Math.max(
          0,
          Math.min(1, k === 1 ? 3 - t : 1.5 - t),
        )
        shard.count = low ? 12 : 20
        for (let j = 0; j < shard.count; j++) {
          const a = j * 2.4 + (k === 3 ? t * 5 : t * 0.3),
            b = ((j * 13) % 21) / 21
          const r =
            k === 1 ? 0.65 + b * 2.38 : Math.min(1, t * 3) * (0.6 + 2.3 * b)
          const h = k === 1 ? (0.34 + b * 1.48) * Math.min(1, t * 5) : 0.21
          const y =
            k === 1
              ? h * 0.52
              : k === 3
                ? t * (1.5 + b * 3)
                : t * (6 + b * 6) - t * t * 9
          dummy.position.set(Math.cos(a) * r, y, Math.sin(a) * r)
          dummy.rotation.set(k === 1 ? 0.32 : t * 5, a, k === 1 ? -0.28 : t * 3)
          dummy.scale.set(k === 1 ? 0.28 : 0.14, h, k === 1 ? 0.25 : 0.14)
          dummy.updateMatrix()
          shard.setMatrixAt(j, dummy.matrix)
        }
        shard.instanceMatrix.needsUpdate = true
      }
    },
  }
}
