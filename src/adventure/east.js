export const sites = {
  grove: { x: 13.55, z: -9.6, label: 'Đọc dấu chân trong rừng' },
  arch: { x: 18, z: 2, label: 'Xem bia dưới vòm đá' },
  cave: { x: 18, z: -10, label: 'Mở rương trong hang' },
  cache: { x: 11, z: 16, label: 'Tìm dưới đám nấm' },
}
export const bounds = {
  wins: 15,
  contract: 5,
  shards: 999,
  soup: 99,
  xp: 12,
  clues: 3,
  opened: 3,
}
export function eastSave() {
  return {
    wins: 0,
    contract: 0,
    shards: 0,
    soup: 0,
    xp: 0,
    clues: 0,
    opened: 0,
  }
}
export function validateEast(e) {
  for (const [key, max] of Object.entries(bounds)) {
    if (!Number.isInteger(e[key]) || e[key] < 0 || e[key] > max) e[key] = 0
  }
  if (e.contract < 2 || e.wins & (1 << (e.contract - 2))) e.contract = 0
}
export function nextClue(e) {
  if (e.opened === 3) return 'Đã tìm thấy cả hai rương ở bờ đông.'
  if (e.opened & 1) return 'Rương đã mở · Phía nam đền còn một vòng nấm'
  if (!(e.clues & 1))
    return 'Qua cầu, rẽ trái đến rừng thông phía bắc. Tìm dấu chân bên đèn xanh.'
  if (!(e.clues & 2))
    return 'Tìm vòm đá phía đông nam rừng. Đếm những viên ngọc vàng trên bia.'
  return 'Trong hang ở góc đông bắc, chọn số ngọc đã thấy dưới vòm đá.'
}
export function inspectSite(s, id, answer) {
  const e = s.east
  if (id === 'grove') {
    e.clues |= 1
    return 'Vết chân hướng về vòm đá · Đếm ngọc trên bia'
  }
  if (id === 'arch') {
    e.clues |= 2
    return 'Khắc trên bia: “Mỗi đốm vàng là một tiếng chuông trong hang.”'
  }
  if (id !== 'cave' && id !== 'cache') return ''
  const bit = id === 'cave' ? 1 : 2
  if (e.opened & bit) return 'Rương trống'
  if (bit === 1) {
    if (e.clues !== 3) return nextClue(e)
    if (answer !== 3) return 'Âm vang tắt dần · Hãy nhìn lại bia đá'
  }
  e.opened |= bit
  s.farm.wood += 3
  e.soup = Math.min(99, e.soup + 1)
  return 'Tìm thấy 3 gỗ và 1 súp bí'
}
export function craft(s, recipe) {
  const e = s.east
  if (
    recipe === 'soup' &&
    s.farm.phase === 'trade' &&
    s.farm.harvest > 1 &&
    e.soup < 99
  ) {
    s.farm.harvest--
    e.soup++
    return 'Đã nấu 1 súp bí'
  }
  if (recipe === 'stone' && e.shards > 0) {
    e.shards--
    s.stone += 3
    return 'Đã ghép 3 đá xây nhà'
  }
  return recipe === 'soup'
    ? 'Cần ít nhất 2 quả sau thu hoạch và chỗ trong túi'
    : 'Cần 1 mảnh linh'
}
export function eat(e, hp) {
  if (hp >= 100 || !e.soup) return hp
  e.soup--
  return Math.min(100, hp + 42)
}
