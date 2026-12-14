import { dens, engaged } from '../hunt.js'
import { craft, inspectSite, nextClue } from './east.js'

export function expedition(state, modal, finish, select) {
  const e = state.east
  function journal(monster) {
    const options = []
    if (!engaged(monster)) {
      if (e.contract) options.push(['Trở lại tuyến chính', () => select(0)])
      for (let i = 2; i < dens.length; i++) {
        if (!(e.wins & (1 << (i - 2))) && e.contract !== i)
          options.push(['Săn ' + dens[i].label, () => select(i)])
      }
    }
    options.push(
      ['Nấu súp · 1 bí', () => finish(craft(state, 'soup'))],
      ['Ghép 3 đá · 1 mảnh linh', () => finish(craft(state, 'stone'))],
      ['Đóng'],
    )
    modal(
      'Dấu tích bờ đông',
      nextClue(e) +
        '  ·  ' +
        e.shards +
        ' mảnh linh  ·  ' +
        e.soup +
        ' súp (V)  ·  Đấu sĩ ' +
        e.xp +
        '/12. Q → Q → T để kết liễu. X né, đỡ sát lúc trúng đòn rồi Q để phản công.',
      options,
    )
  }
  function inspect(id) {
    if (id === 'cave' && e.clues === 3 && !(e.opened & 1)) {
      modal(
        'Khóa chuông',
        'Gõ bao nhiêu tiếng theo dấu khắc dưới vòm đá?',
        [2, 3, 4].map((n) => [
          n + ' tiếng',
          () => finish(inspectSite(state, id, n)),
        ]),
      )
    } else finish(inspectSite(state, id))
  }
  return { journal, inspect }
}
