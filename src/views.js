import * as T from 'three'
import { roundGuard } from './actors.js'
import { Batch, pi, steel } from './art.js'
import { leather } from './surfaces.js'
import actions from '../assets/actions.json'
function light(scene, color, intensity, x, y, z) {
  const l = new T.DirectionalLight(color, intensity)
  l.position.set(x, y, z)
  scene.add(l)
  return l
}
export function equipment() {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(65, 1, 0.01, 5)
  light(scene, 0xffd9a3, 2.3, -3, 4, 1)
  light(scene, 0xffe0ab, 3.8, 2, 4, -4)
  scene.add(new T.HemisphereLight(0xd5e7ff, 0xb39678, 1))
  const guard = roundGuard(scene)
  // The player sees the grip, the inner wood and the back of the rim.
  const hand = new Batch(scene)
  hand.cyl(0x362318, 0, -0.21, 0, 0.076, 0.272, 0.8, 16, 0, 0, 0, leather)
  hand.cyl(0x5d615e, 0, -0.217, 0, 0.094, 0.184, 0.83, 16, 0, 0, 0, steel)
  for (const y of [-0.314, -0.138])
    hand.cyl(
      0xb9955e,
      0,
      y,
      0,
      y < -0.2 ? 0.094 : 0.081,
      0.012,
      1,
      20,
      0,
      0,
      0,
      steel,
    )
  hand.ball(0x583120, 0, -0.023, 0, 0.082, 0.109, 0.061, 2)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.035
    hand.ball(
      0x583120,
      x,
      0.079,
      -0.023,
      0.022,
      0.073 - Math.abs(x) * 0.34,
      0.025,
      2,
      -0.31,
    )
    hand.ball(0x6d7376, x, 0.023, 0.044, 0.021, 0.03, 0.014, 1, 0, 0, 0, steel)
  }
  hand.ball(
    0x583120,
    -0.086,
    0.008,
    -0.04,
    0.033,
    0.067,
    0.031,
    1,
    0.05,
    0,
    0.5,
  )
  const glove = hand.finish(false)
  let lift = 0
  return (
    renderer,
    dt,
    block,
    job,
    phase,
    activity,
    flash,
    clip,
    progress,
    variant = 0,
  ) => {
    const frames = actions[clip],
      u = progress * 31
    const angle = frames
      ? T.MathUtils.lerp(
          frames[Math.floor(u)][6],
          frames[Math.ceil(u)][6],
          u % 1,
        )
      : 0
    const amount = frames ? Math.sin(progress * pi) : 0
    const reach = -Math.sin(angle) * amount
    lift += (Number(block) - lift) * (1 - Math.exp(-dt * 9))
    cam.aspect = innerWidth / innerHeight
    cam.updateProjectionMatrix()
    const width = 0.637 * cam.aspect,
      bob = Math.sin(phase) * 0.019 * activity
    guard.position.set(
      -width * 0.57 + 0.16 * lift,
      -0.625 + 0.294 * lift + bob - job * 0.14,
      -0.588 - 0.071 * lift + flash * 0.11,
    )
    guard.rotation.set(-0.31 - 0.22 * lift, pi + 0.64 - 0.37 * lift, 0.15 + bob)
    glove.position.set(
      width * 0.4 - 0.18 * job,
      -0.53 + 0.412 * job + 0.017 * activity * Math.cos(phase),
      -0.54 - 0.19 * job,
    )
    glove.position.z -= reach * 0.26
    glove.position.y +=
      amount * (0.074 - 0.102 * Math.cos(angle)) +
      (clip === 'jump' ? amount * 0.136 : 0)
    glove.rotation.set(-0.84 - 0.48 * job + angle * 0.32 * amount, -0.36, 0.41)
    if (clip === 'strike') {
      // The return swing crosses the chest, the finisher rises then drops.
      const sweep = amount * Math.cos(progress * pi)
      glove.position.x +=
        variant === 2 ? -0.29 * amount - 0.33 * sweep : 0.18 * sweep
      glove.position.y +=
        variant === 3 ? 0.34 * sweep : variant === 4 ? 0.08 * amount : 0
      glove.rotation.z +=
        amount * (variant === 2 ? -0.85 : variant === 3 ? 0.59 : 0.2)
      if (variant === 4) glove.position.z -= amount * 0.22
    }
    if (clip === 'dig' || clip === 'gather') guard.position.y -= amount * 0.29
    guard.scale.setScalar(Math.min(1, cam.aspect * 0.94))
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(scene, cam)
    renderer.autoClear = true
  }
}
