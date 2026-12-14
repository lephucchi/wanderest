export function startFarm() {
  return {
    phase: 'soil',
    kind: '',
    age: 0,
    water: 0,
    fence: 0,
    wood: 5,
    quest: 0,
    gold: 0,
    trust: 0,
    harvest: 0,
    loss: 0,
    exposed: 0,
    xp: 0,
    trained: 0,
    season: 1,
    reinforced: false,
  }
}
export function duration(f) {
  return f.kind === 'Hổ phách' ? 72 : 43
}
export function advance(f, dt, stroll = false) {
  if (f.phase !== 'grow') return
  if (stroll) {
    f.age = Math.min(duration(f), f.age + dt)
    if (f.age >= duration(f)) f.phase = 'ripe'
    return
  }
  if (f.quest === 2 || f.water / 1.65 >= duration(f) - f.age)
    dt = Math.min(dt, duration(f) - f.age)
  if (f.quest === 2) f.water = 100
  const wet = Math.min(dt, f.water / 1.65)
  f.water = f.quest === 2 ? 100 : Math.max(0, f.water - dt * 1.65)
  f.age = Math.min(duration(f), f.age + wet)
  const wear = f.reinforced ? 0.31 : 0.82
  const unsafe = Math.max(0, dt - f.fence / wear)
  f.fence = Math.max(0, f.fence - wear * dt)
  f.exposed += unsafe
  const losses = Math.floor(f.exposed / 13)
  f.exposed -= losses * 13
  f.loss = Math.min(3, f.loss + losses)
  if (f.age >= duration(f)) f.phase = 'ripe'
}
export function tend(f, key) {
  switch (key) {
    case 'soil':
      if (f.phase !== 'soil') return false
      f.phase = 'seed'
      break
    case 'early':
    case 'amber':
      if (f.phase !== 'seed') return false
      f.kind = key === 'early' ? 'Bí mật' : 'Hổ phách'
      f.phase = 'grow'
      f.water = f.quest === 2 ? 100 : 0
      break
    case 'water':
      if (f.phase !== 'grow' || f.water >= 99) return false
      f.water = 100
      break
    case 'build':
      if (f.fence > 0 || f.wood < 3) return false
      f.wood -= 3
      f.fence = 100
      break
    case 'fix':
      if (f.fence <= 0 || f.fence >= 99 || f.wood < 1) return false
      f.wood--
      f.fence = Math.min(100, f.fence + 55)
      break
    case 'upgrade':
      if (f.reinforced || f.gold < 5 || !f.fence) return false
      f.gold -= 5
      f.reinforced = true
      f.fence = 100
      break
    case 'harvest':
      if (f.phase !== 'ripe') return false
      f.harvest = 6 - f.loss
      f.phase = 'trade'
      break
    case 'sell':
    case 'give':
      if (f.phase !== 'trade') return false
      f.gold += key === 'sell' ? f.harvest * (f.kind === 'Hổ phách' ? 4 : 2) : 0
      f.trust += key === 'sell' ? 1 : 3
      if (key === 'give') f.wood += 4
      Object.assign(f, {
        kind: '',
        phase: 'soil',
        season: f.season + 1,
        age: 0,
        water: 0,
        harvest: 0,
        loss: 0,
        exposed: 0,
      })
      break
    case 'wood':
      f.wood += 3
      return true
    case 'gear':
      if (f.quest !== 0) return false
      f.quest = 1
      return true
    case 'mill':
      if (f.quest !== 1) return false
      f.quest = 2
      f.gold += 5
      break
    default:
      return false
  }
  f.xp++
  return true
}
export const spots = {
  garden: { x: -0.25, z: 3.18, aim: [2.02, 1.32], label: 'Vườn' },
  wood: { x: -1.7, z: 5.07, aim: [-2.65, 5.12], label: 'Gỗ khô' },
  gear: { x: 9.31, z: -2.38, aim: [9.46, -1.75], label: 'Bờ đông' },
  mill: { x: 3.46, z: -4.62, aim: [4.68, -5.7], label: 'Guồng nước' },
  trade: { x: -1.14, z: -0.24, aim: [-2.35, -1.5], label: 'An' },
  practice: { x: -0.48, z: -4.52, aim: [-1.34, -5.44], label: 'Sân tập' },
}
export function next(f) {
  if (f.phase === 'trade') return ['trade', 'Gặp An']
  if (f.phase === 'soil') return ['garden', 'Xới đất']
  if (f.phase === 'seed') return ['garden', 'Chọn giống']
  if (f.phase === 'ripe') return ['garden', 'Hái ' + (6 - f.loss) + ' quả']
  if (f.water <= 0) return ['garden', 'Tưới nước']
  if (!f.fence)
    return f.wood >= 3 ? ['garden', 'Dựng rào · 3 gỗ'] : ['wood', 'Nhặt gỗ']
  if (f.quest === 0) return ['gear', 'Qua cầu tìm bánh răng']
  if (f.quest === 1) return ['mill', 'Sửa guồng nước']
  if (f.fence < 35)
    return f.wood ? ['garden', 'Sửa rào · 1 gỗ'] : ['wood', 'Nhặt gỗ']
  if (f.trained < 3) return ['practice', 'Đến sân tập']
  return ['garden', 'Chăm vườn']
}
