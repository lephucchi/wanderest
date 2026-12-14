import fs from 'node:fs'
import * as T from 'three'
import { BVHLoader } from 'three/addons/loaders/BVHLoader.js'
// Extract one full gait between consecutive forward ankle peaks. Retarget
// sagittal angles from joint positions to remove source skeleton rest offsets.
function bake(id, cut) {
  const { skeleton, clip } = new BVHLoader().parse(
    fs.readFileSync(process.argv[2] + '/' + id + '.bvh', 'utf8'),
  )
  const root = skeleton.bones[0],
    mixer = new T.AnimationMixer(root)
  mixer.clipAction(clip).play()
  const p = (n) => skeleton.getBoneByName(n).getWorldPosition(new T.Vector3())
  const frames = [],
    peaks = []
  for (let i = 0; i < clip.duration * 120 - 1; i++) {
    mixer.setTime(i / 120)
    const right = p('LeftUpLeg').sub(p('RightUpLeg')).normalize()
    const forward = new T.Vector3()
      .crossVectors(right, new T.Vector3(0, 1, 0))
      .normalize()
    const angle = (a, b) => {
      const d = p(b).sub(p(a))
      return -Math.atan2(d.dot(forward), -d.y)
    }
    const row = ['Left', 'Right'].flatMap((s) => {
      const thigh = angle(s + 'UpLeg', s + 'Leg'),
        arm = angle(s + 'Arm', s + 'ForeArm')
      return [
        thigh,
        angle(s + 'Leg', s + 'Foot') - thigh,
        arm,
        angle(s + 'ForeArm', s + 'Hand') - arm,
      ]
    })
    row.push(root.position.y, p('LeftFoot').sub(p('RightFoot')).dot(forward))
    const spine = p('Neck').sub(p('Hips'))
    row.push(
      Math.atan2(spine.dot(forward), spine.y),
      p('RightHand').sub(p('RightArm')).dot(forward),
    )
    frames.push(row)
  }
  if (cut) {
    const [a, b] = cut
    const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x))
    return Array.from({ length: 32 }, (_, i) => {
      const row = frames[Math.round(a + (i * (b - a)) / 31)]
      return [...row.slice(0, 8).map(wrap), row[10]].map(
        (x) => Math.round(x * 1000) / 1000,
      )
    })
  }
  for (let i = 2; i < frames.length - 2; i++)
    if (
      frames[i][9] > 6 &&
      frames[i][9] >= frames[i - 1][9] &&
      frames[i][9] > frames[i + 1][9] &&
      i - (peaks.at(-1) ?? -90) > 58
    )
      peaks.push(i)
  console.log(id, frames.length, peaks, frames[peaks[0]])
  const a = peaks[0],
    b = peaks[1]
  if (!b) throw Error('Missing stride')
  const rows = Array.from(
    { length: 36 },
    (_, k) => frames[Math.round(a + ((b - a) * k) / 36)],
  )
  const mean = rows.reduce((v, r) => v + r[8], 0) / rows.length
  return rows.map((r) =>
    r
      .slice(0, 9)
      .map(
        (v, j) => Math.round((j === 8 ? (v - mean) * 0.054 : v) * 1000) / 1000,
      ),
  )
}
fs.writeFileSync('assets/gait.json', JSON.stringify([bake(1), bake(3)]))
fs.writeFileSync(
  'assets/actions.json',
  JSON.stringify({
    dig: bake('79_04', [90, 248]),
    gather: bake('02_06', [32, 285]),
    jump: bake('02_04', [81, 222]),
    strike: bake('02_05', [112, 244]),
  }),
)
