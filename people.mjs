import fs from 'node:fs'
const lines = (f) =>
  fs.readFileSync(process.argv[2] + '/' + f, 'utf8').split(/\r?\n/)
const load = (f) => JSON.parse(fs.readFileSync(process.argv[2] + '/' + f))
const rig = load('default.mhskel'),
  weights = load('default_weights.mhw').weights
const names = [
  'root',
  'spine05',
  'spine04',
  'spine03',
  'spine02',
  'spine01',
  'neck01',
  'neck02',
  'neck03',
  'head',
  'jaw',
]
for (const side of ['.L', '.R'])
  for (const name of [
    'clavicle',
    'shoulder01',
    'upperarm01',
    'upperarm02',
    'lowerarm01',
    'lowerarm02',
    'wrist',
    'pelvis',
    'upperleg01',
    'upperleg02',
    'lowerleg01',
    'lowerleg02',
    'foot',
    'eye',
    ...Array.from(
      { length: 15 },
      (_, i) => 'finger' + (1 + Math.floor(i / 3)) + '-' + ((i % 3) + 1),
    ),
  ])
    names.push(name + side)
const meta = { names, models: [] }
const parts = []
for (const sex of ['male', 'female']) {
  const v = [],
    groups = {}
  let g
  for (const line of lines('base.obj')) {
    const [op, ...fields] = line.trim().split(/\s+/)
    if (op === 'v') v.push(fields.map(Number))
    if (op === 'g') g = groups[fields[0]] = []
    if (op === 'f') g.push(fields.map((x) => parseInt(x) - 1))
  }
  for (const l of lines(sex + '.target')) {
    const [i, ...d] = l.trim().split(/\s+/).map(Number)
    if (d.length === 3 && v[i]) v[i] = d.map((x, k) => x + v[i][k])
  }
  const indices = groups.body.flatMap(([a, b, c, d]) =>
    d === undefined ? [a, b, c] : [a, b, c, a, c, d],
  )
  const n = Math.max(...new Set(indices)) + 1
  const floor = Math.min(...v.slice(0, n).map((a) => a[1]))
  const scale =
    (sex === 'male' ? 1.83 : 1.71) /
    (Math.max(...v.slice(0, n).map((a) => a[1])) - floor)
  function point([x, y, z]) {
    return [x, y - floor, z].map((x) => +(x * scale).toFixed(5))
  }
  function joint(name) {
    const ids = rig.joints[rig.bones[name].head]
    return point(
      [0, 1, 2].map((k) => ids.reduce((s, i) => s + v[i][k], 0) / ids.length),
    )
  }
  function boneIndex(name) {
    while (name && !names.includes(name)) name = rig.bones[name]?.parent
    return Math.max(0, names.indexOf(name))
  }
  const joints = names.map((name) => [
    name === 'root' ? -1 : boneIndex(rig.bones[name].parent),
    ...joint(name),
  ])
  const influences = Array.from({ length: n }, () => new Map())
  for (const [name, entries] of Object.entries(weights)) {
    const b = boneIndex(name)
    for (const [i, w] of entries)
      if (i < n) influences[i].set(b, (influences[i].get(b) || 0) + w)
  }
  const data = Buffer.alloc(n * 14 + indices.length * 2)
  for (let i = 0; i < n; i++) {
    point(v[i]).forEach((x, k) =>
      data.writeInt16LE(Math.round(x * 10000), 14 * i + k * 2),
    )
    const row = [...influences[i]].sort((a, b) => b[1] - a[1]).slice(0, 4)
    let sum = row.reduce((s, x) => s + x[1], 0),
      left = 255
    row.forEach(([b, w], k) => {
      data[14 * i + 6 + k] = b
      const value =
        k === row.length - 1
          ? left
          : Math.min(left, Math.round((w * 255) / sum))
      data[14 * i + 10 + k] = value
      left -= value
    })
    if (left) throw Error('missing weights ' + i)
  }
  indices.forEach((x, i) => data.writeUInt16LE(x, n * 14 + i * 2))
  meta.models.push({ joints, n, count: indices.length })
  parts.push(data)
  console.log(sex, n, joints.slice(0, 25))
}
fs.writeFileSync('assets/rig.bin', Buffer.concat(parts))
fs.writeFileSync('assets/rig.json', JSON.stringify(meta))
