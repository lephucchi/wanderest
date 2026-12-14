import * as T from 'three'
import { stream } from './physics.js'
import ripples from '../assets/soilN.webp'
export function river(scene, renderer) {
  const level = -0.27
  const geometry = new T.PlaneGeometry(3.76, 64, 16, 235)
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, level, -7)
  const pos = geometry.attributes.position
  for (let i = 0; i < pos.count; i++)
    pos.setX(i, pos.getX(i) + stream(pos.getZ(i)))
  const target = new T.WebGLRenderTarget(448, 256),
    mirror = new T.PerspectiveCamera()
  const normals = new T.TextureLoader().load(ripples)
  normals.wrapS = normals.wrapT = T.RepeatWrapping
  const u = {
    lake: { value: target.texture },
    t: { value: 0 },
    rip: { value: normals },
    mvp: { value: new T.Matrix4() },
    useMirror: { value: 0 },
  }
  const mesh = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      uniforms: u,
      side: T.DoubleSide,
      vertexShader: `uniform float t;uniform mat4 mvp;
 varying vec3 v;varying vec4 screen;
 void main(){
 v=position;
 v.y+=sin(position.z*7.-t*3.+position.x*3.)*.013+.011*cos(position.z*5.+position.x*10.-t*4.);
 screen=mvp*vec4(v,1.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
 }`,
      fragmentShader: `varying vec3 v;varying vec4 screen;
 uniform sampler2D lake,rip;uniform float t,useMirror;
 void main(){
 vec3 eye=normalize(cameraPosition-v);
 vec2 p=vec2(v.x-6.95-1.15*sin(v.z*.24),v.z);
 vec2 nw=texture2D(rip,vec2(p.x*.23,p.y*.43-t*.18)).rg+texture2D(rip,vec2(p.x*.48+t*.05,p.y*.91-t*.34)).gr-1.;
 nw+=vec2(.14*sin(p.x*13.-t+p.y),.14*cos(p.y*12.-t*5.+p.x*8.));
 vec3 n=normalize(vec3(nw.x*.31,1.,nw.y*.43));
 float fres=.205+.77*pow(1.-clamp(dot(n,eye),0.,1.),3.);
 vec2 uv=screen.xy/max(screen.w,.001)*.5+.5;
 vec3 reflection=texture2D(lake,clamp(uv+nw*.049,.002,.998)).rgb;
 vec3 openSky=mix(vec3(.089,.18,.21),vec3(.57,.67,.67),smoothstep(.065,.49,eye.y+nw.y*.18));
 reflection=mix(openSky,reflection,useMirror*.86);
 vec3 col=mix(vec3(.012,.102,.128),vec3(.091,.232,.224),smoothstep(.45,1.62,abs(p.x)+nw.x*.15));
 float foam=smoothstep(.29,.6,nw.y+nw.x*.52)*(.04+.68*smoothstep(1.1,1.63,abs(p.x))+.64*exp(-length(vec2(p.x,p.y+6.2))));
 float glint=pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.44,.65,-.6)))),66.);
 col=mix(col,reflection,fres)+vec3(1.,.8,.52)*glint*1.4+vec3(foam);
 gl_FragColor=vec4(mix(col,vec3(.82,.8,.71),smoothstep(14.,42.,distance(v,cameraPosition))),1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  scene.add(mesh)
  scene.userData.waterGeometry = geometry
  geometry.computeBoundingBox()
  geometry.boundingBox.expandByScalar(0.04)
  const frustum = new T.Frustum(),
    view = new T.Matrix4(),
    previous = new T.Matrix4()
  let last = -1
  const look = new T.Vector3(),
    plane = new T.Plane(),
    clip = new T.Vector4(),
    q = new T.Vector4()
  // Oblique clipping keeps the submerged bank out of the reflected scene.
  return (time, quality, shooting = false) => {
    u.t.value = time
    const cam = scene.userData.cam
    if (quality === 1) {
      u.useMirror.value = 0
      return
    }
    view.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
    // The clock stops in photo mode. A pan or crop still changes the mirror.
    if (
      u.useMirror.value &&
      time - last < 0.044 &&
      (!shooting || previous.equals(view))
    )
      return
    if (
      !frustum.setFromProjectionMatrix(view).intersectsBox(geometry.boundingBox)
    ) {
      u.useMirror.value = 0
      return
    }
    previous.copy(view)
    last = time
    mirror.position.copy(cam.position)
    mirror.position.y = level * 2 - cam.position.y
    cam.getWorldDirection(look)
    look.y *= -1
    mirror.up.set(0, -1, 0)
    mirror.lookAt(look.add(mirror.position))
    mirror.updateMatrixWorld()
    mirror.projectionMatrix.copy(cam.projectionMatrix)
    plane.setComponents(0, 1, 0, -level).applyMatrix4(mirror.matrixWorldInverse)
    clip.set(...plane.normal.toArray(), plane.constant)
    const proj = mirror.projectionMatrix.elements
    q.set(
      Math.sign(clip.x) / proj[0],
      Math.sign(clip.y) / proj[5],
      -1,
      (1 + proj[10]) / proj[14],
    )
    clip.multiplyScalar(2 / clip.dot(q))
    proj[2] = clip.x
    proj[6] = clip.y
    proj[10] = clip.z + 1
    proj[14] = clip.w
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    u.mvp.value.multiplyMatrices(
      mirror.projectionMatrix,
      mirror.matrixWorldInverse,
    )
    mesh.visible = false
    renderer.setRenderTarget(target)
    renderer.render(scene, mirror)
    renderer.setRenderTarget(null)
    mesh.visible = true
    u.useMirror.value = 1
    return true
  }
}
