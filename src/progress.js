import { places } from './travel.js'
import { eastSave, validateEast } from './adventure/east.js'
import { startFarm, spots } from './farm.js'
export const saveKey = 'nha-cuoi-suoi:v1'
export const sites = {
  quarry: { x: -16, z: 1, aim: [-17.6, 1], label: 'Mỏ đá Tây' },
  tower: { x: -16, z: -7, aim: [-16, -9], label: 'Tháp Gió' },
  shrine: { x: 16, z: 10, aim: [16, 12], label: 'Đền Bình Minh' },
  plot: { x: -10.62, z: 6.95, aim: [-9, 13], label: 'Đồi Mộc' },
}
Object.assign(spots, sites)
export const costs = [
  [2, 3],
  [4, 1],
  [3, 2],
]
export const stages = ['Đặt móng', 'Dựng khung', 'Lợp mái', 'Nghỉ tại nhà']
export const trail = [
  ['tower', 'Tìm bia cổ ở Tháp Gió'],
  ['shrine', 'Giải ấn đền phía đông'],
  ['trade', 'Trả ngọc cho An'],
]
export function fresh() {
  return {
    farm: startFarm(),
    style: { body: 0, hair: 0, long: false, coat: 0, tone: 0 },
    stone: 0,
    home: 0,
    story: 0,
    x: -0.36,
    z: 3.85,
    yaw: -0.196,
    roof: 0,
    rest: '',
    hunt: 0,
    east: eastSave(),
    quality: 0,
    echoes: 0,
    dawn: false,
    rain: false,
    stroll: true,
    trip: {
      heading: 0,
      anchored: false,
      ashore: false,
      place: 1,
      x: 0,
      z: 3,
      yaw: 0,
      pitch: -0.09,
    },
  }
}
export function readSave(raw) {
  if (!raw) return fresh()
  const values = JSON.parse(raw),
    result = fresh()
  function restore(obj, input) {
    for (const key of Object.keys(obj)) {
      const v = input?.[key]
      if (typeof obj[key] === 'object') restore(obj[key], v)
      else if (
        typeof obj[key] === typeof v &&
        (typeof v !== 'number' || Number.isFinite(v))
      )
        obj[key] = v
    }
  }
  restore(result, values)
  validateEast(result.east)
  if (
    !Number.isInteger(result.echoes) ||
    result.echoes < 0 ||
    result.echoes > 63
  )
    result.echoes = 0
  if (values?.stroll === undefined && result.east.contract)
    result.stroll = false
  if (
    !Number.isInteger(result.trip.place) ||
    result.trip.place < 0 ||
    result.trip.place >= places.length ||
    !result.stroll
  )
    result.trip.place = 0
  for (const key of ['hunt', 'quality'])
    if (![0, 1, 2].includes(result[key])) result[key] = 0
  if (
    result.farm.season < 2 ||
    !['choose', 'sunset', 'stars'].includes(result.rest)
  )
    result.rest = ''
  for (const k of ['story', 'home'])
    if (![0, 1, 2, 3].includes(result[k])) result[k] = 0
  for (const k of ['body', 'hair', 'coat', 'tone'])
    if (
      !Number.isInteger(result.style[k]) ||
      result.style[k] < 0 ||
      result.style[k] > (k === 'body' ? 1 : 3)
    )
      result.style[k] = 0
  if (!['soil', 'seed', 'grow', 'ripe', 'trade'].includes(result.farm.phase))
    throw Error('invalid farm')
  if (Math.abs(result.x) > 20 || result.z < -12 || result.z > 18) {
    result.x = -0.36
    result.z = 3.85
  }
  return result
}
export function construct(state) {
  const cost = costs[state.home]
  if (!cost || state.farm.wood < cost[0] || state.stone < cost[1]) return false
  state.farm.wood -= cost[0]
  state.stone -= cost[1]
  state.home++
  return true
}
export function discover(state, site) {
  if (site !== trail[state.story]?.[0]) return false
  state.story++
  if (site === 'tower') state.stone += 2
  if (site === 'trade') {
    state.farm.wood += 6
    state.farm.gold += 10
    state.farm.trust += 2
  }
  return true
}
