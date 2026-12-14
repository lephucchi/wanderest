import { changeDeck, nearPier, pier, spells, walkIsland } from './islet.js'
import { mirrorlake } from './mirrorlake.js'
import { lakeId, launch, anchor, row } from './rowing.js'
import { landscapeView, atlas as skyNoise } from './skies.js'
import {
  discover as findEcho,
  trailMask,
  trails,
  places,
  moveVisitor,
  visitPoint,
  elevation,
} from './travel.js'
import { budget, locationName, lookScale, walkingHeight } from './scenery.js'
import {
  fresh,
  readSave,
  saveKey,
  construct,
  discover,
  costs,
  stages,
  trail,
} from './progress.js'
import { region } from './region.js'
import { tend, next, duration, advance, spots } from './farm.js'
import { equipment } from './views.js'
import { fighter, begin, dodge, advanceFighter } from './combat/fighter.js'
import {
  focusState,
  toggleFocus,
  follow,
  drill,
  nearDummy,
} from './combat/target.js'
import { battleHud, targetHud } from './combat/hud.js'
import { landmarks } from './adventure/landmarks.js'
import { sites, eat } from './adventure/east.js'
import { expedition } from './adventure/journal.js'
import {
  attack,
  encounter,
  engaged,
  tick,
  reward,
  spawn,
  dens,
  distance as dist,
} from './hunt.js'
import { mask } from './beast.js'
import * as T from 'three'
import { world, villager } from './world.js'
import { person } from './actors.js'
import { overlook } from './rest.js'
import {
  trunk,
  contact,
  solids,
  body,
  steer,
  integrate,
  ground,
  clamp,
  wheelStep,
  movement,
} from './physics.js'
const $ = (id) => document.getElementById(id),
  canvas = $('game'),
  dialog = $('panel')
function boot() {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: false,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(71, 1, 0.047, 118)
  scene.userData.cam = cam
  let state,
    saveWarning = false
  try {
    state = readSave(localStorage.getItem(saveKey))
  } catch {
    state = fresh()
    saveWarning = true
  }
  const f = state.farm
  let tickWorld, landscape, an, renderEast, paintMonster, hands
  let vista = null,
    visitor = null,
    shooting = false,
    portrait = false,
    framing = 0,
    skyTime = 0
  let villagePitch = 0.035,
    walkY,
    walkLens = null
  function loadValley() {
    if (tickWorld) return
    tickWorld = world(scene, renderer)
    landscape = region(scene, state)
    an = person(scene, true)
    trunk(npc.x, npc.z, 0.37, 1.95)
    renderEast = landmarks(scene, state.east)
    paintMonster = mask(scene)
  }
  let hero = person(scene, false, state.style)
  const p = body(state.x, state.z),
    npc = body(...villager)
  const fill = new T.DirectionalLight(0xdceaff, 0.35)
  fill.position.set(1, 4, 7)
  scene.add(fill)

  let clip = '',
    span = 0,
    jumpAge = 1,
    stamp = -1
  let yaw = state.yaw,
    pitch = 0.035,
    clock = 0,
    growth = 0.001,
    job = 0,
    flash = 0,
    notice = 0
  const east = state.east
  const current = () =>
    east.contract ? encounter(east.contract) : spawn(state.hunt)
  const combat = fighter(),
    focus = focusState()
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let monster = current(),
    health = 100

  let mode = state.quality,
    dpr = mode === 0 ? 0.8 : 1,
    sound = null,
    enabled = false
  const keys = new Set(),
    stick = { x: 0, z: 0 }
  const waterWheel = { speed: 0.15, angle: 0 }
  let drag = null,
    inspecting = false,
    distance = 3.1,
    facing = 0,
    boom = 3,
    pending = null,
    phase = 0

  let guideYaw = null,
    guidePitch = 0.08,
    fov = 71
  function inspect(active) {
    if (inspecting === active) return
    inspecting = active
    if (active) {
      facing = yaw + Math.PI
      boom = distance
    }
    $('inspect').setAttribute('aria-pressed', String(active))
    $('status').hidden = !active
    $('aim').hidden = active
    if (mode === 2) renderer.shadowMap.needsUpdate = true
  }
  const eye = $('inspect')
  eye.onpointerdown = (e) => {
    eye.setPointerCapture(e.pointerId)
    inspect(true)
  }
  eye.onlostpointercapture = () => inspect(keys.has('KeyI'))
  function face(x, z, tilt) {
    if (locked() || inspecting) return
    guideYaw = Math.atan2(p.x - x, p.z - z)
    guidePitch = tilt
  }
  function shadowQuality() {
    renderer.shadowMap.type = mode === 2 ? T.PCFShadowMap : T.BasicShadowMap
    for (const actor of [hero, an]) {
      if (!actor) continue
      actor.root.traverse((obj) => {
        if (!obj.isMesh) return
        obj.userData.caster ??= obj.castShadow
        obj.castShadow = mode === 2 && obj.userData.caster
      })
    }
  }
  function resize() {
    shadowQuality()
    const low = !shooting && (mode === 1 || (mode === 0 && dpr < 0.84))
    canvas.classList.toggle('lightPass', !vista && low)
    scene.userData.setDetail?.(low, low && (mode === 1 || dpr < 0.68))
    const pixels = [1152000, 409600, 3600000][mode]
    const scale =
      Math.min(
        devicePixelRatio,
        Math.sqrt(pixels / (innerWidth * innerHeight)),
      ) * dpr
    if (
      canvas.width !== Math.floor(innerWidth * scale) ||
      canvas.height !== Math.floor(innerHeight * scale)
    )
      renderer.setDrawingBufferSize(innerWidth, innerHeight, scale)
    updateLens()
  }
  function updateLens() {
    cam.aspect = innerWidth / innerHeight
    cam.fov =
      cam.aspect < 1
        ? vista
          ? Math.min(110, fov + 27)
          : Math.min(92, fov + 12)
        : fov
    if (portrait && framing)
      cam.setViewOffset(
        innerWidth,
        innerHeight,
        (framing * innerWidth) / 6,
        0,
        innerWidth,
        innerHeight,
      )
    else cam.clearViewOffset()
  }
  resize()
  window.addEventListener('resize', resize)
  function note(f = 440, len = 0.23, delay = 0) {
    if (!enabled) return
    const o = sound.createOscillator(),
      g = sound.createGain(),
      t = sound.currentTime + delay
    o.type = 'sine'
    o.frequency.value = f
    o.connect(g)
    g.connect(sound.destination)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.084, t + 0.015)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.start()
    o.stop(t + len)
  }
  $('audio').onclick = () => {
    if (!sound) sound = new AudioContext()
    sound.resume()
    enabled = !enabled
    if (!enabled) vista?.listen?.(null)
    note(660)
    $('wave').setAttribute(
      'd',
      enabled
        ? 'M16 8Q20 12 16 16M19 5Q25 12 19 19'
        : 'M16 10L21 15M16 15L21 10',
    )
  }
  function toast(msg) {
    $('toast').textContent = msg
    $('toast').style.opacity = 1
    notice = 2.55
  }
  function resetCam() {
    focus.target = null
    yaw = innerWidth < innerHeight ? -0.57 : -0.196
    pitch = 0.035
    guideYaw = null
    fov = 71
    resize()
  }
  $('camera').onclick = resetCam
  function release() {
    focus.target = null
    combat.practice = 0
    keys.clear()
    if (!shooting) inspect(false)

    stick.x = stick.z = 0
    $('knob').style.transform = ''
    drag = null
  }
  function modal(title, info, actions) {
    release()
    if (document.pointerLockElement === canvas) document.exitPointerLock()
    vista?.quiet?.()
    dialog.replaceChildren()
    const h = document.createElement('h2')
    h.textContent = title
    dialog.append(h)
    const para = document.createElement('p')
    para.textContent = info
    dialog.append(para)
    for (const [label, fn] of actions) {
      const b = document.createElement('button')
      b.textContent = label
      b.onclick = () => {
        dialog.close()
        fn?.()
      }
      dialog.append(b)
    }
    dialog.showModal()
  }
  let tracking = null,
    lastSave = 0,
    erasing = false,
    previous = ''
  function persist() {
    if (erasing || saveWarning) return
    if (vista)
      Object.assign(state.trip, {
        heading: visitor.heading ?? 0,
        anchored: visitor.anchored ?? false,
        ashore: visitor.ashore ?? false,
        x: visitor.x,
        z: visitor.z,
        yaw: walkLens?.yaw ?? yaw,
        pitch: walkLens?.pitch ?? pitch,
      })
    else Object.assign(state, { x: p.x, z: p.z, yaw: walkLens?.yaw ?? yaw })
    const value = JSON.stringify(state)
    if (previous === value) return
    try {
      localStorage.setItem(saveKey, value)
      previous = value
    } catch {
      $('storage').textContent = 'Không lưu được · Kiểm tra quyền lưu trữ'
    }
  }
  window.addEventListener('pagehide', persist)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      persist()
      vista?.quiet?.()
    }
  })
  function resetProgress() {
    modal(
      'Xóa tiến trình?',
      'Nhà, ngoại hình và mọi tài nguyên trong bản lưu này sẽ bị xóa.',
      [
        ['Giữ bản lưu', settings],
        [
          'Xóa và chơi lại',
          () => {
            try {
              localStorage.removeItem(saveKey)
              erasing = true
              location.reload()
            } catch {
              toast('Không xóa được bản lưu')
            }
          },
        ],
      ],
    )
  }
  function objective() {
    if (tracking) return [tracking, pending?.label || spots[tracking].label]
    if (state.stroll && f.phase === 'grow')
      return [
        'garden',
        'Bí chín sau ' + Math.ceil(duration(f) - f.age) + ' giây',
      ]
    return next(f)
  }
  function journey(key) {
    visit(key, () => {
      tracking = null
      face(...spots[key].aim, 0.17)
      if (key === 'plot') {
        guideYaw = null
        yaw = Math.atan2(p.x + 9, p.z - 13)
        pitch = -0.12
        house()
        return
      }
      if (key === 'quarry') {
        state.stone += 4
        play('dig', 1.05)
        toast('Đá xây nhà +4')
        persist()
        return
      }
      if (key === 'tower') {
        discover(state, key)
        persist()
        modal(
          'Bia cổ Tháp Gió',
          'Trong khe đá có hai viên đá đẽo. Trên bia khắc “Bình minh đánh thức chim, suối dẫn đường, trăng khép cửa”. Mang lời giải tới ngôi đền phía đông.',
          [['Qua đền', () => journey('shrine')], ['Đi sau']],
        )
      } else if (key === 'shrine') {
        modal(
          'Ba dấu ấn',
          'Chọn thứ tự theo lời bia ở Tháp Gió. Bình minh đánh thức chim, suối dẫn đường, trăng khép cửa.',
          [
            [
              'Trăng · Chim · Suối',
              () => toast('Ấn chưa mở · Thử lại từ sổ tay'),
            ],
            [
              'Chim · Suối · Trăng',
              () => {
                discover(state, key)
                persist()
                toast('Đã nhận ngọc · Đem về cho An')
              },
            ],
            [
              'Suối · Trăng · Chim',
              () => toast('Ấn chưa mở · Thử lại từ sổ tay'),
            ],
          ],
        )
      } else if (discover(state, key)) {
        persist()
        modal(
          'An · Viên ngọc trở về',
          '“Đây là viên ngọc trên ngọn đèn của mẹ mình. Cảm ơn bạn!” Nhận 6 gỗ, 10 xu và 2 tín nhiệm.',
          [['Đến khu đất', () => journey('plot')], ['Tiếp tục']],
        )
      }
      update()
    })
  }
  function atlas() {
    if (job || dialog.open) return
    pending = null
    tracking = null
    const tasks = [['Dấu tích bờ đông · J', openEast]]
    if (monster)
      tasks.push([
        'Săn ' +
          monster.label +
          (east.contract
            ? ' · Tự chọn'
            : ' · Bờ đông ' + (state.hunt + 1) + '/2'),
        trackHunt,
      ])
    if (state.story < 3) {
      const [id, title] = trail[state.story]
      tasks.push([title, () => journey(id)])
    }
    tasks.push(
      ['Đồi Mộc · ' + stages[state.home], () => journey('plot')],
      ['Mỏ đá phía tây · +4 đá', () => journey('quarry')],
      ['Gỗ bên vườn · +3 gỗ', () => visit('wood', () => apply('wood'))],
      ['Về vườn', () => visit('garden', () => toast('Đã về vườn'))],
      ['Đóng'],
    )
    modal(
      'Đường mòn thung lũng',
      (state.story === 3
        ? 'Đã trả ngọc cho An'
        : 'Ngọc bình minh · ' + state.story + '/3') +
        '  ·  ' +
        f.wood +
        ' gỗ  ·  ' +
        state.stone +
        ' đá',
      tasks,
    )
    if (monster) setDen()
    const map = document.createElement('div')
    map.id = 'valleyMap'
    for (const [id, label] of Object.entries({
      tower: 'Tháp Gió',
      quarry: 'Mỏ đá',
      plot: 'Đồi Mộc',
      garden: 'Vườn',
      shrine: 'Đền cổ',
      gear: 'Cầu',
      ...(monster ? { hunt: monster.label } : {}),
      player: 'Bạn',
    })) {
      const pt = id === 'player' ? p : spots[id],
        mark = document.createElement('span')
      mark.style.left = 12 + pt.x * 1.97 + 38 + '%'
      mark.style.top = 10 + (pt.z + 12) * 2.6 + '%'
      mark.textContent = label
      mark.className = id
      map.append(mark)
    }
    dialog.querySelector('p').after(map)
  }
  function house() {
    const stage = state.home,
      cost = costs[stage]
    const tasks = []
    if (cost) {
      if (stage === 0)
        tasks.push([
          'Đổi mái · ' + (state.roof ? 'Xanh rêu' : 'Đất nung'),
          () => {
            state.roof = 1 - state.roof
            persist()
            house()
          },
        ])
      tasks.push([
        stages[stage] + ' · ' + cost[0] + ' gỗ + ' + cost[1] + ' đá',
        () => {
          if (!construct(state)) {
            toast('Thiếu vật liệu · Mở M để tìm đá và gỗ')
            return
          }
          persist()
          play('dig', 1.05)
          renderer.shadowMap.needsUpdate = true
          toast(
            [
              '',
              'Móng đã xong',
              'Khung đã vững',
              'Nhà hoàn tất · Có thể nghỉ để chăm vườn',
            ][state.home],
          )
        },
      ])
    } else
      tasks.push([
        'Nghỉ và chăm vườn · 20 giây',
        () => {
          advance(f, 20, state.stroll)
          persist()
          update()
          toast('Đã nghỉ · Vườn trôi qua 20 giây')
        },
      ])
    tasks.push(['Tìm vật liệu', atlas], ['Đóng'])
    modal(
      'Đồi Mộc · ' + stage + '/3',
      'Kho vật liệu có ' +
        f.wood +
        ' gỗ và ' +
        state.stone +
        ' đá. ' +
        (cost
          ? 'Làm từng phần rồi nhấn H để xây tiếp.'
          : state.stroll
            ? 'Nghỉ giúp cây lớn nhanh.'
            : 'Nghỉ giúp cây lớn nhanh. Rào và nước vẫn tiêu hao.'),
      tasks,
    )
  }
  function goHome() {
    if (!job && !dialog.open) {
      pending = null
      journey('plot')
    }
  }
  function setStroll(value) {
    if (value === state.stroll) return
    keys.delete('mouseGuard')
    keys.delete('block')
    state.stroll = value
    $('ui').classList.remove('quietWalk')
    tracking = pending = focus.target = null
    Object.assign(combat, fighter())
    monster = current()
    if (monster) setDen()
    persist()
    update()
  }
  function switchPace() {
    if (job || dialog.open) return
    setStroll(!state.stroll)
    toast(
      state.stroll
        ? 'Dạo chơi · Vườn tự lớn, quái nghỉ chân'
        : 'Phiêu lưu · Chăm vườn và săn quái',
    )
  }
  function lake() {
    if (!dialog.open && !job && !engaged(monster)) chooseRest(false)
  }
  let spell = 0
  function cast(kind = spell, x = 0, y = 0) {
    if (!vista?.draw || watching || shooting || dialog.open) return
    if (kind !== spell) {
      spell = kind
      for (const [i, b] of [...$('runes').children].entries())
        b.setAttribute('aria-pressed', String(i === spell))
    }
    vista.cast(cam, spell, x, y)
  }
  spells.forEach((label, i) => {
    const b = document.createElement('button')
    b.textContent = i + 1 + ' ' + label
    b.setAttribute('aria-pressed', String(!i))
    b.onclick = () => cast(i)
    $('runes').append(b)
  })
  function lakeLabels() {
    $('moor').hidden = visitor.ashore
    $('moor').textContent = visitor.anchored ? 'Nhổ neo' : 'Thả neo'
    $('sunsetView').textContent = state.dawn ? 'Ngắm sớm' : 'Ngắm chiều'
    $('timeLake').textContent = state.dawn ? 'Bình minh' : 'Hoàng hôn'
    $('rainLake').setAttribute('aria-pressed', String(state.rain))
    $('rainLake').textContent = state.rain ? 'Tạnh mưa' : 'Gọi mưa'
    $('boatCam').textContent = deckView
      ? visitor.ashore
        ? 'Góc mắt'
        : 'Trên thuyền'
      : 'Toàn cảnh'
    $('navLake').textContent = visitor.ashore
      ? 'WASD đi · E về thuyền'
      : 'W/S chèo · A/D lái · Space neo'
    pierLabel()
  }
  function pierLabel() {
    const near = nearPier(visitor)
    const label = near
      ? visitor.ashore
        ? 'Lên thuyền'
        : 'Cập bến'
      : visitor.ashore
        ? 'Tìm thuyền'
        : 'Hướng bến'
    if ($('dock').textContent !== label) {
      $('dock').textContent = label
      $('dock').classList.toggle('near', near)
    }
  }
  function dock() {
    if (!vista?.draw || shooting || watching) return
    release()
    if (changeDeck(visitor)) {
      yaw = visitor.yaw
      pitch = 0.12
      deckView = false
      lakeLabels()
      toast(
        visitor.ashore
          ? 'Đảo Chuông · 1–4 tung phép, chạm để nhắm'
          : 'Đã rời bến',
      )
      persist()
      return
    }
    yaw = Math.atan2(visitor.x - pier.x, visitor.z - pier.z)
    pitch = 0.12
    if (!visitor.ashore) {
      visitor.heading = yaw
      visitor.turn = 0
      if (visitor.anchored) moor()
    }
    toast(
      visitor.ashore
        ? 'Đi về cầu gỗ để lên thuyền'
        : 'Chèo thẳng tới cầu gỗ rồi nhấn Cập bến',
    )
  }
  $('dock').onclick = dock
  for (const [id, key] of [
    ['rainLake', 'rain'],
    ['timeLake', 'dawn'],
  ])
    $(id).onclick = () => {
      state[key] = !state[key]
      lakeLabels()
      persist()
    }
  function moor() {
    if (!vista?.draw || shooting || dialog.open) return
    if (visitor.ashore) return
    anchor(visitor)
    $('moor').textContent = visitor.anchored ? 'Nhổ neo' : 'Thả neo'
    toast(visitor.anchored ? 'Đã neo thuyền' : 'Đang thả trôi')
    persist()
  }
  $('moor').onclick = moor
  $('boatCam').onclick = () => {
    if (vista?.draw) switchBoatCam()
  }
  let deckView = false,
    watching = false,
    watchStart = 0
  function prepareRower() {
    if (!vista?.draw || !renderer.extensions.has('KHR_parallel_shader_compile'))
      return
    const currentLake = vista
    window.requestIdleCallback?.(() => {
      if (vista === currentLake && !deckView && !watching && !shooting)
        renderer.compileAsync(hero.root, cam, currentLake.scene)
    })
  }
  function watchSunset(active) {
    watching = active
    release()
    if (active) {
      if (locked()) document.exitPointerLock()
      watchStart = skyTime
      if (!visitor.anchored) visitor.turn = 0
      $('ui').classList.remove('quietWalk')
    }
    $('ui').hidden = active
  }
  $('sunsetView').onclick = () => watchSunset(true)
  function switchBoatCam() {
    deckView = !deckView
    lakeLabels()
  }
  function travel(id, initial = false) {
    if (!initial) {
      if (!vista) villagePitch = pitch
      persist()
    }
    release()
    guideYaw = null
    hero.setDistant(false)
    const departing = vista
    if (vista) {
      scene.add(hero.root, hero.shadow)
      vista = null
    }
    if (id) {
      visitor = id === lakeId ? launch(state.trip) : visitPoint(id, state.trip)
      vista = id === lakeId ? mirrorlake(skyNoise()) : landscapeView(id)
      vista.mark?.(trailMask(id, state.echoes))
      yaw = visitor.yaw
      pitch = visitor.pitch
    } else {
      loadValley()
      yaw = state.yaw
      pitch = villagePitch
    }
    if (departing) {
      // Retain common shader programs through the hand-off. The old scene
      // no longer owns the traveller, so it can be released immediately.
      if (vista) renderer.compile(vista.scene, cam)
      departing.dispose()
    }
    if (vista) vista.scene.add(hero.root, hero.shadow)
    prepareRower()
    if (id) state.stroll = true
    $('ui').classList.remove('quietWalk')
    walkY = undefined
    state.trip.place = id
    tracking = pending = null
    $('ui').classList.toggle('away', !!vista)
    $('destination').textContent = places[id]
    $('ui').classList.toggle('afloat', id === lakeId)
    $('moor').textContent = visitor?.anchored ? 'Nhổ neo' : 'Thả neo'
    deckView = false
    $('boatCam').textContent = 'Toàn cảnh'
    if (id === lakeId) lakeLabels()
    $('toast').style.opacity = 0
    notice = 0
    fov = 71
    dpr = mode === 0 ? 0.8 : 1
    frames = elapsed = fps = 0
    resize()
    update()
    if (!initial) persist()
    if (id === lakeId)
      toast(
        visitor.ashore
          ? 'Đảo Chuông · Tìm vòng đá trên đỉnh'
          : visitor.anchored
            ? 'Thuyền đang neo'
            : 'E hướng bến · 1–4 tung phép · Bật loa để nghe tiếng hồ',
      )
    if (trails[id] && trailMask(id, state.echoes) !== 7)
      toast(
        enabled
          ? 'Lại gần tinh thể vàng để nghe giai điệu'
          : 'Tìm tinh thể vàng · Bật âm thanh để nghe nhạc',
      )
    // Scene creation and shader compilation are not walking frames.
    last = performance.now()
  }
  function destinations() {
    if (dialog.open || shooting) return
    if (engaged(monster) || job)
      return toast('Chờ xong thao tác hoặc rời giao tranh để đổi cảnh')
    // Generate the shared sky noise while the destination picker is idle.
    window.requestIdleCallback?.(() => {
      if (dialog.open) renderer.initTexture(skyNoise())
    })
    modal(
      'Bạn muốn đi đâu?',
      'Kéo để nhìn quanh. Dùng WASD hoặc cần cảm ứng để đi bộ hay chèo thuyền.',
      [
        ...[lakeId, 1, 2, 3, 0, 4, 5].map((id) => [
          places[id] +
            (trails[id]
              ? '  ·  ' +
                trails[id]
                  .map((_, i) =>
                    trailMask(id, state.echoes) & (1 << i) ? '◆' : '◇',
                  )
                  .join(' ')
              : '') +
            (id === state.trip.place ? ' · Đang ở đây' : ''),
          () => {
            if (state.trip.place !== id) travel(id)
          },
        ]),
        ['Hồ · Hoàng hôn và trời sao', lake],
        ['Ở lại'],
      ],
    )
  }
  function photo(active) {
    if (active) {
      walkLens = { yaw, pitch, fov }
      const walker = visitor && vista ? visitor : p
      if (walker.grounded) walker.vx = walker.vz = 0
    } else if (walkLens) {
      ;({ yaw, pitch, fov } = walkLens)
      walkLens = null
    }
    release()
    if (locked()) document.exitPointerLock()
    guideYaw = null
    shooting = active
    if (!vista) resize()
    inspect(false)
    portrait = false
    $('ui').hidden = shooting
    $('finder').hidden = !shooting
    $('veil').hidden = shooting
    $('model').setAttribute('aria-pressed', 'false')
    $('model').textContent = 'Thêm người'
    $('lens').value = fov
    $('finder').classList.remove('clear', 'grid')
    $('grid').setAttribute('aria-pressed', 'false')
    framing = 0
    updateFraming()
  }
  function snap() {
    const link = document.createElement('a')
    const label = vista ? places[state.trip.place] : locationName(p)
    link.download = 'Wanderest - ' + label + ' - ' + Date.now() + '.jpg'
    try {
      const scale = Math.min(2, Math.sqrt(2560000 / (innerWidth * innerHeight)))
      renderer.setDrawingBufferSize(innerWidth, innerHeight, scale)
      if (vista) drawView(0)
      else draw(0)
      canvas.toBlob(
        (blob) => {
          if (!blob) return toast('Không lưu được ảnh')
          const url = URL.createObjectURL(blob)
          link.href = url
          link.click()
          setTimeout(() => URL.revokeObjectURL(url), 30000)
        },
        'image/jpeg',
        0.95,
      )
      note(720, 0.09)
      $('shutter').animate([{ opacity: 0.25 }, { opacity: 1 }], {
        duration: 350,
      })
    } finally {
      resize()
    }
  }
  $('places').onclick = destinations
  $('photo').onclick = () => photo(true)
  $('leavePhoto').onclick = () => photo(false)
  $('shutter').onclick = snap
  $('model').onclick = () => {
    portrait = !portrait
    inspect(portrait)
    updateFraming()
    $('model').setAttribute('aria-pressed', String(portrait))
    $('model').textContent = portrait ? 'Ẩn người' : 'Thêm người'
  }
  function updateFraming() {
    $('position').hidden = !portrait
    $('position').textContent =
      framing === 1
        ? 'Người bên trái'
        : framing === -1
          ? 'Người bên phải'
          : 'Người ở giữa'
    updateLens()
  }
  $('position').onclick = () => {
    framing = framing === 1 ? -1 : framing + 1
    updateFraming()
  }
  $('grid').onclick = () => {
    const visible = $('finder').classList.toggle('grid')
    $('grid').setAttribute('aria-pressed', String(visible))
  }
  $('lens').oninput = () => {
    fov = Number($('lens').value)
    updateLens()
  }
  $('clear').onclick = () => $('finder').classList.toggle('clear')
  $('pace').onclick = switchPace
  $('lake').onclick = lake
  $('map').onclick = atlas
  let preview = null
  function chooseRest(end) {
    dialog.oncancel = end ? (e) => e.preventDefault() : null
    const options = [
      ['18:00 · Ngắm hoàng hôn', () => restView('sunset', end)],
      ['22:00 · Ngắm trời sao', () => restView('stars', end)],
    ]
    if (!end) options.push(['Quay lại'])
    else
      options.push([
        'Tiếp tục đi dạo',
        () => {
          state.rest = ''
          dialog.oncancel = null
          persist()
          update()
        },
      ])
    modal(
      end ? 'Khép lại vụ ' + (f.season - 1) : 'Dừng chân',
      end
        ? 'Đã giao bí cho An. Bạn muốn dành buổi tối ở đồi ven hồ vào lúc nào?'
        : 'Chọn giờ ngắm hồ. Khu vườn sẽ chờ bạn.',
      options,
    )
  }
  function restView(when, end) {
    const night = when === 'stars'
    if (end) {
      state.rest = when
      persist()
    }
    const lakeScene = overlook(renderer, state.style, night)
    $('ui').hidden = true
    preview = lakeScene.draw
    function leave() {
      preview = null
      lakeScene.dispose()
      dialog.oncancel = null
      dialog.classList.remove('rest', 'quiet')
      dialog.onclick = null
      $('ui').hidden = false
      renderer.shadowMap.needsUpdate = true
    }
    function finish() {
      leave()
      state.rest = ''
      persist()
      update()
      if (vista) drawView(0)
      else draw(0)
    }
    dialog.classList.add('rest')
    modal(
      night ? '22:00  ·  Trời sao' : '18:00  ·  Hoàng hôn',
      [
        'Điều gì hôm nay khiến bạn mỉm cười?',
        'Nếu mang theo một kỷ niệm, bạn sẽ chọn khoảnh khắc nào?',
        'Có điều gì bạn muốn để lại bên hồ?',
      ][(f.season - (end ? 2 : 1)) % 3],
      [
        [
          night ? 'Ngắm hoàng hôn' : 'Ngắm trời sao',
          () => {
            leave()
            restView(night ? 'sunset' : 'stars', end)
          },
        ],
        [
          'Lưu bưu thiếp',
          () => {
            dialog.showModal()
            // Render the still at screen resolution even when motion is downscaled.
            renderer.setDrawingBufferSize(
              innerWidth,
              innerHeight,
              Math.min(
                devicePixelRatio,
                Math.sqrt(2073600 / (innerWidth * innerHeight)),
              ),
            )
            try {
              lakeScene.draw(0)
              const link = document.createElement('a')
              link.download = 'Wanderest-' + when + '.jpg'
              link.href = canvas.toDataURL('image/jpeg', 0.94)
              link.click()
            } finally {
              resize()
            }
          },
        ],
        [
          end ? 'Bắt đầu vụ ' + f.season : vista ? 'Trở lại' : 'Về vườn',
          finish,
        ],
      ],
    )
    dialog.oncancel = (e) => {
      e.preventDefault()
      dialog.close()
      finish()
    }
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.classList.toggle('quiet')
    }
    preview(0)
  }
  $('customize').onclick = customize
  function customize() {
    if (dialog.open || job) return
    const draft = { ...state.style }
    const stage = new T.Scene(),
      camera = new T.PerspectiveCamera(36, 1, 0.03, 10)
    const light = new T.DirectionalLight(0xffe0bd, 2.5)
    light.position.set(-3, 4, 3)
    const rim = new T.DirectionalLight(0xffcc98, 3)
    rim.position.set(2, 4, -2)
    stage.add(light, rim, new T.HemisphereLight(0xf0f4ff, 0xc7ac93, 1.6))
    stage.background = new T.Color(0x172629)
    const backdrop = new T.Mesh(
      new T.PlaneGeometry(20, 12),
      new T.ShaderMaterial({
        vertexShader:
          'varying vec2 xy; void main(){xy=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 xy; void main(){float light=exp(-.46*length(xy-vec2(-.4,1.65))); float pillar=.015*cos(xy.x*4.);gl_FragColor=vec4(vec3(.03,.074,.08)+light*vec3(.42,.44,.38)+pillar,1.);}',
      }),
    )
    backdrop.position.z = -2
    stage.add(backdrop)
    const podium = new T.Mesh(
      new T.CylinderGeometry(0.79, 0.85, 0.15, 48),
      new T.MeshStandardMaterial({ color: 0x5d5744 }),
    )
    podium.position.y = -0.079
    stage.add(podium)
    let model,
      rot = -0.25,
      zoom = false,
      time = 0
    function refresh() {
      model?.dispose()
      model = person(stage, false, draft)
    }
    refresh()
    const done = () => {
      backdrop.geometry.dispose()
      backdrop.material.dispose()
      preview = null
      model.dispose()
      podium.geometry.dispose()
      podium.material.dispose()
      dialog.classList.remove('tailor')
      $('ui').hidden = false
      renderer.shadowMap.needsUpdate = true
      dialog.oncancel = null
    }
    modal('Ngoại hình', '', [
      [
        'Lưu ngoại hình',
        () => {
          done()
          state.style = draft
          if (vista) scene.add(hero.root, hero.shadow)
          hero.dispose()
          hero = person(scene, false, draft)
          if (vista) vista.scene.add(hero.root, hero.shadow)
          prepareRower()
          shadowQuality()
          persist()
          toast('Đã đổi ngoại hình')
        },
      ],
      ['Hủy', done],
    ])
    dialog.oncancel = done
    $('ui').hidden = true
    dialog.classList.add('tailor')
    for (const [name, label, options] of [
      ['body', 'Dáng người', ['Nam', 'Nữ']],
      ['long', 'Kiểu tóc', ['Ngắn', 'Dài']],
      ['hair', 'Màu tóc', ['Nâu', 'Đồng', 'Vàng', 'Đen']],
      ['tone', 'Màu da', ['Sáng', 'Mật ong', 'Nâu', 'Đậm']],
      ['coat', 'Áo', ['Lục', 'Đỏ', 'Lam', 'Tím']],
    ]) {
      const row = document.createElement('label'),
        sel = document.createElement('select')
      row.textContent = label
      options.forEach((label, i) => sel.add(new Option(label, i)))
      sel.value = +draft[name]
      sel.onchange = () => {
        draft[name] = name === 'long' ? !!+sel.value : +sel.value
        refresh()
      }
      row.append(sel)
      dialog.querySelector('p').append(row)
    }
    const turn = document.createElement('button')
    turn.textContent = 'Xoay 45°'
    turn.onclick = () => (rot += Math.PI / 4)
    const close = document.createElement('button')
    close.textContent = 'Cận mặt'
    close.onclick = () => {
      zoom = !zoom
      close.textContent = zoom ? 'Toàn thân' : 'Cận mặt'
    }
    dialog.querySelector('p').append(turn, close)
    preview = (dt) => {
      time += dt
      camera.aspect = innerWidth / innerHeight
      const mobile = innerWidth < 740,
        aim = zoom ? (draft.body ? 1.51 : 1.63) : 0.92
      camera.position.set(0, aim, (zoom ? 1.07 : 3.54) * (mobile ? 1.52 : 1))
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        mobile ? 0 : innerWidth * 0.16,
        mobile ? innerHeight * 0.19 : 0,
        innerWidth,
        innerHeight,
      )
      camera.updateProjectionMatrix()
      model.pose(time, dt, { x: 0, y: 0, z: 0, vx: 0, vz: 0 }, rot)
      renderer.render(stage, camera)
    }
  }
  function settings() {
    modal(
      'Wanderest',
      vista
        ? 'WASD đi bộ · Kéo để nhìn · K mở máy ảnh · M chọn cảnh · F thả chuột · C đổi trang phục.'
        : 'O đổi cảnh · K chụp ảnh · N đổi Dạo chơi / Phiêu lưu · L ngắm hồ và lưu bưu thiếp. Dạo chơi cho vườn tự lớn, không bị tấn công. G bắt đầu phiêu lưu. WASD di chuyển · Shift chạy · E tương tác gần. M chọn điểm đến, tự đi theo dấu vàng. Qua cầu phía đông săn quái. Tab khóa mục tiêu, Q đánh nhẹ, T đánh mạnh, X né, chuột phải đỡ, P tập đỡ ở hình nộm. J xem nhiệm vụ bờ đông, V ăn súp. F thả chuột, I giữ để xem nhân vật, B sổ tay.',
      [
        ['Tiếp tục'],
        [
          'Hình ảnh · ' + ['Tự động', 'Tiết kiệm', 'Chi tiết cao'][mode],
          () => {
            mode = (mode + 1) % 3
            state.quality = mode
            persist()
            dpr = 1
            renderer.shadowMap.needsUpdate = true
            resize()
            settings()
          },
        ],
        ['Ngoại hình · C', customize],
        ['Đổi cảnh', destinations],
        ...(vista
          ? []
          : [
              ['Bản đồ · M', atlas],
              ['Xây nhà · H', goHome],
            ]),
        ['Chơi lại từ đầu', resetProgress],
      ],
    )
    const el = document.createElement('small')
    el.id = 'perf'
    dialog.append(el)
    el.textContent = stats()
  }
  $('settings').onclick = settings
  function update() {
    const [, hint] = objective()
    $('ui').classList.toggle('stroll', state.stroll)
    $('ui').classList.toggle('guided', !!tracking)
    const name = vista ? places[state.trip.place] : locationName(p)
    if ($('area').textContent !== name) $('area').textContent = name
    const paceLabel = state.stroll ? 'Dạo chơi' : 'Phiêu lưu'
    if ($('paceName').textContent !== paceLabel)
      $('paceName').textContent = paceLabel
    $('guardXP').textContent = f.trained + east.xp + ' / 15'
    $('farmXP').textContent = f.xp + ' XP'
    $('orange').style.width = ((f.trained + east.xp) / 15) * 100 + '%'
    $('green').style.width = Math.min(100, f.xp * 10) + '%'
    $('objective').textContent =
      (f.phase === 'grow'
        ? f.kind + ' · ' + Math.floor((f.age / duration(f)) * 100) + '%    '
        : '') + hint
    $('ledger').textContent =
      'Rào ' +
      Math.ceil(f.fence) +
      '%  ·  Nước ' +
      Math.ceil(f.water) +
      '%  ·  ' +
      f.wood +
      ' gỗ  ·  ' +
      f.gold +
      ' xu'
  }
  function play(name, time) {
    clip = name
    job = span = time
  }
  function apply(key) {
    if (!tend(f, key)) {
      toast('Chưa đủ vật liệu hoặc chưa cần thao tác')
      return
    }
    if (key === 'sell' || key === 'give') {
      east.wins = 0
      if (state.hunt === 2) {
        state.hunt = 0
        monster = current()
        if (monster) setDen()
      }
      state.rest = 'choose'
      update()
      persist()
      chooseRest(true)
      return
    }
    play(
      key === 'soil' || key === 'build' || key === 'fix' ? 'dig' : 'gather',
      1.05,
    )
    note(540)
    update()
    toast(
      {
        soil: 'Đất đã tơi · Chọn giống bí',
        early: 'Đã gieo bí mật',
        amber: 'Đã gieo bí hổ phách',
        build: 'Đã dựng rào · Có thể đi khám phá',
        water: 'Đất đã đủ ẩm',
        fix: 'Đã thay thanh rào hỏng',
        upgrade: 'Rào gia cố · Độ bền tăng',
        gear: 'Đã nhặt bánh răng · Mang về guồng',
        mill: 'Nước tự chảy vào vườn · +5 xu',
        wood: '+3 gỗ',
        harvest: 'Đã thu hoạch ' + f.harvest + ' quả',
      }[key],
    )
    renderer.shadowMap.needsUpdate = true
  }
  function setDen() {
    const den = dens[monster.index]
    spots.hunt = { ...den, aim: [den.x, den.z] }
  }
  function trackHunt() {
    if (!monster) return
    setStroll(false)
    setDen()
    tracking = 'hunt'
    pending = null
    update()
    toast(
      p.x < 8.6
        ? 'Qua cầu phía đông · WASD theo dấu vàng'
        : 'Tìm ' + monster.label + ' theo dấu vàng',
    )
  }
  if (monster) setDen()
  $('hunt').onclick = trackHunt
  function visit(place, done, label = spots[place].label) {
    const spot = spots[place]
    if (dist(p, spot) > 1.65) {
      tracking = place
      pending = { done, label }
      update()
      toast('Đi theo dấu vàng · E khi đến gần')
      return
    }
    tracking = pending = null
    face(...spot.aim, 0.22)
    done()
  }
  function task(key) {
    if (key === 'practice') {
      toast('Nhấn Q để tập ra đòn · ' + f.trained + '/3')
      return
    }
    if (key === 'trade') {
      modal(
        'An · Người giữ vườn',
        'Vụ ' +
          f.season +
          ' thu được ' +
          f.harvest +
          ' quả. Tín nhiệm hiện tại ' +
          f.trust +
          '.',
        [
          [
            'Bán lấy ' + f.harvest * (f.kind === 'Hổ phách' ? 4 : 2) + ' xu',
            () => apply('sell'),
          ],
          ['Tặng An · +3 tín nhiệm và 4 gỗ', () => apply('give')],
          ['Để sau'],
        ],
      )
      return
    }
    if (key === 'mill') {
      modal(
        'Khơi dòng nước',
        'Bánh răng có 12 răng. Trục bơm cần quay chậm bằng một nửa trục guồng. Chọn bánh lớn ăn khớp với bánh 12 răng.',
        [8, 24, 36].map((n) => [
          n + ' răng',
          () =>
            n === 24 ? apply('mill') : toast('Thử lại · Số răng phải gấp đôi'),
        ]),
      )
      return
    }
    if (key !== 'garden') {
      apply(key)
      return
    }
    if (f.phase === 'seed') {
      modal(
        'Chọn giống',
        state.stroll
          ? 'Chọn giống rồi đi ngắm cảnh. Vườn tự lớn, không cần tưới hay dựng rào.'
          : 'Một lần tưới giữ ẩm khoảng 60 giây. Bí hổ phách cần tưới thêm hoặc sửa guồng nước.',
        [
          ['Bí mật · 43 giây · 2 xu/quả', () => apply('early')],
          ['Hổ phách · 72 giây · 4 xu/quả', () => apply('amber')],
        ],
      )
      return
    }
    if (f.phase === 'soil') apply('soil')
    else if (f.phase === 'ripe') apply('harvest')
    else if (state.stroll && f.phase === 'grow')
      toast('Bí đang lớn · Còn ' + Math.ceil(duration(f) - f.age) + ' giây')
    else if (f.water <= 0) apply('water')
    else if (!f.fence) apply('build')
    else if (f.fence < 35) apply('fix')
    else journal()
  }
  const eastMenu = expedition(
    state,
    modal,
    (message) => {
      toast(message)
      persist()
      update()
    },
    (index) => {
      east.contract = index
      monster = current()
      tracking = pending = null
      if (monster) trackHunt()
      persist()
    },
  )
  function openEast() {
    if (!dialog.open && !job) eastMenu.journal(monster)
  }
  function action() {
    if (dialog.open || job || !p.grounded) return
    if (engaged(monster) || combat.roll) return
    if (
      tracking &&
      tracking !== 'hunt' &&
      pending &&
      dist(p, spots[tracking]) <= 1.65
    ) {
      visit(tracking, pending.done)
      return
    }
    const key = nearby()
    if (!key) {
      toast('Hãy đến gần điểm tương tác · WASD')
      return
    }
    if (sites[key]) return eastMenu.inspect(key)
    if (key === 'practice') {
      if (state.stroll)
        return modal(
          'Sân tập',
          'Chuyển sang Phiêu lưu để luyện tập và chăm vườn thủ công?',
          [['Phiêu lưu', switchPace], ['Đi tiếp']],
        )
      strike()
      return
    }
    if (
      ['plot', 'quarry', 'shrine', 'tower'].includes(key) ||
      (key === 'trade' && f.phase !== 'trade')
    ) {
      journey(key)
      return
    }
    task(key)
  }
  const eastKeys = Object.keys(sites)
  function nearby() {
    if (p.x > 9)
      for (const id of eastKeys) if (dist(p, sites[id]) <= 1.65) return id
    const key = state.stroll && f.phase === 'grow' ? 'garden' : next(f)[0]
    if (dist(p, spots[key]) <= 1.65) return key
    const ids = ['garden', 'wood', 'practice', 'plot', 'quarry']
    if (f.quest < 2) ids.push(f.quest ? 'mill' : 'gear')
    if (state.story < 3) ids.push(trail[state.story][0])
    let nearest = 1.65,
      result = ''
    for (const id of ids) {
      const d = dist(p, spots[id])
      if (d < nearest) {
        nearest = d
        result = id
      }
    }
    return result
  }
  function journal() {
    if (job || dialog.open) return
    pending = null
    tracking = null
    const jobs = [
      ['Bản đồ & nhiệm vụ · M', atlas],
      ['Nhà của tôi · H', goHome],
      ['Ngoại hình · C', customize],
      ['Dừng chân · Ngắm hồ', () => chooseRest(false)],
    ]
    const garden = (label, key) =>
      jobs.push([label, () => visit('garden', () => apply(key), label)])
    if (!state.stroll && f.fence > 0 && f.fence < 99)
      garden('Sửa rào · 1 gỗ / +55%', 'fix')
    if (!state.stroll && !f.fence) garden('Dựng rào · 3 gỗ', 'build')
    if (f.fence && !f.reinforced) garden('Gia cố lâu bền · 5 xu', 'upgrade')
    if (!state.stroll && f.phase === 'grow' && f.water < 99)
      garden('Tưới thêm', 'water')
    for (const [id, label] of [
      ['wood', 'Nhặt gỗ khô'],
      [
        f.quest === 0 ? 'gear' : 'mill',
        f.quest ? 'Lắp bánh răng' : 'Qua cầu tìm bánh răng',
      ],
      ['practice', 'Sân tập · Q đánh, P tập đỡ'],
    ]) {
      if (id !== 'mill' || f.quest !== 2)
        jobs.push([label, () => visit(id, () => task(id))])
    }
    modal(
      'Sổ tay · Vụ ' + f.season,
      'Gỗ ' +
        f.wood +
        ' · Xu ' +
        f.gold +
        ' · Tín nhiệm ' +
        f.trust +
        ' · Rào ' +
        Math.ceil(f.fence) +
        '%. ' +
        (state.stroll
          ? ''
          : f.quest === 2
            ? 'Đã mở tưới tự động. '
            : 'Sửa guồng để tưới tự động. ') +
        (state.stroll
          ? 'Dạo chơi · Vườn tự lớn, không mất quả. '
          : 'Mất 1 quả mỗi 13 giây vườn thiếu rào, tối đa 3 quả. ') +
        (f.loss ? 'Đã mất ' + f.loss + ' quả.' : ''),
      [...jobs, ['Quay lại']],
    )
  }
  $('book').onclick = journal
  function aimTarget() {
    if (dialog.open || state.stroll) return
    const previous = focus.target
    if (toggleFocus(focus, monster, p)) guideYaw = null
    else if (!previous) toast('Cần nhìn thấy quái trong phạm vi 7 m')
  }
  function practice() {
    if (dialog.open || job || combat.practice) return
    if (!nearDummy(p)) return toast('Hãy đến cạnh hình nộm ở sân tập')
    setStroll(false)
    combat.practice = 1.6
    face(...spots.practice.aim, 0.14)
    note(440, 0.08)
  }
  $('focus').onclick = aimTarget
  $('drill').onclick = practice
  function strike(heavy = false) {
    if (job || !p.grounded || dialog.open) return
    if (state.stroll) return
    const swing = begin(combat, heavy)
    if (!swing) return
    play('strike', swing.duration)
    note(heavy ? 146 : 245, 0.07)
  }
  function impact(swing) {
    const hit = attack(monster, p, yaw, swing, pitch)
    if (hit) {
      combat.freeze = swing.heavy || swing.counter ? 0.068 : 0.038
      combat.shake = swing.heavy ? 0.14 : 0.075
      note(swing.counter ? 710 : hit >= 2 ? 480 : 325, 0.11)
      if (reward(state, monster)) {
        toast(
          monster.label +
            ' đã tan · ' +
            (monster.index === 1
              ? '+14 xu, +4 đá, +2 mảnh linh'
              : '+6 xu, +2 đá, +1 mảnh linh'),
        )
        focus.target = null
        monster = current()
        if (monster) {
          setDen()
          tracking = 'hunt'
        } else tracking = null
        pending = null
        health = 100
        persist()
        update()
      }
      return
    }
    if (nearDummy(p)) {
      facing = Math.atan2(-1.34 - p.x, -5.44 - p.z)
      flash = 0.54
      note(215)
      if (f.trained < 3) {
        f.trained++
        if (f.trained === 3) {
          f.wood += 2
          toast('Hoàn thành luyện tập · +2 gỗ')
        } else toast('Luyện tập ' + f.trained + '/3')
      }
      update()
    }
  }
  function evade() {
    if (state.stroll || job || dialog.open || !p.grounded) return
    const { dx, dz } = direction()
    if (dodge(combat, dx, dz, yaw)) note(190, 0.09)
  }
  function heal() {
    if (dialog.open) return
    const next = eat(east, health)
    if (next === health)
      return toast(health === 100 ? 'Máu đã đầy' : 'J · Nấu súp sau khi hái bí')
    health = next
    persist()
    note(660)
  }
  $('heavy').onclick = () => strike(true)
  $('evade').onclick = evade
  $('soup').onclick = heal
  function jump() {
    if (p.grounded && !job && !combat.roll) {
      jumpAge = 0
      p.vy = 5.75
      p.grounded = false
      note(278, 0.12)
    }
  }
  $('jump').onclick = jump
  $('parry').onpointerdown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    keys.add('block')
  }
  $('parry').onlostpointercapture = () => keys.delete('block')
  $('action').onclick = action
  {
    const el = $('guard')
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId)
      strike()
    }
  }
  window.addEventListener('keydown', (e) => {
    if (dialog.open || e.ctrlKey || e.metaKey || e.altKey) return
    if (watching) {
      if (e.repeat) return
      watchSunset(false)
      if (e.code === 'Escape' || e.code === 'KeyG') return
    }
    if (e.code === 'KeyK' && !e.repeat) return photo(!shooting)
    if (shooting) {
      if (e.code === 'Escape') photo(false)
      if (e.code === 'Space') {
        e.preventDefault()
        if (!e.repeat) snap()
      }
      if (e.code === 'KeyU' && !e.repeat) $('clear').click()
      return
    }
    if (e.code === 'KeyO' && !e.repeat) return destinations()
    // Avoid immediately closing the settings dialog opened by this Escape.
    if (e.code === 'Escape' && !locked()) e.preventDefault()
    if (e.code === 'KeyU' && !e.repeat && state.stroll) {
      $('ui').classList.toggle('quietWalk')
      return
    }
    if (vista) {
      if (e.code === 'Space') e.preventDefault()
      if (vista.draw && !e.repeat) {
        if (e.code === 'KeyE') return dock()
        if (e.code === 'KeyT') return $('timeLake').click()
        if (e.code === 'KeyV') return $('rainLake').click()
        if (e.code === 'KeyQ') return cast()
        if (/^Digit[1-4]$/.test(e.code)) return cast(Number(e.code.at(-1)) - 1)
        if (e.code === 'KeyG') return watchSunset(true)
        if (e.code === 'Space') return moor()
        if (e.code === 'KeyI') return switchBoatCam()
      }
      if (!e.repeat) {
        if (e.code === 'KeyM') return destinations()
        if (e.code === 'KeyL') return lake()
        if (e.code === 'KeyC') return customize()
        if (e.code === 'KeyF') return toggleMouse()
        if (e.code === 'Escape') return settings()
        if (e.code === 'KeyR') {
          yaw = 0
          pitch = vista.draw ? 0.11 : -0.09
          fov = 71
          resize()
        }
      }
      keys.add(e.code)
      return
    }
    if (
      e.code === 'Tab' &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey &&
      (focus.target || (monster && p.x >= 6.5 && dist(p, monster) <= 7))
    ) {
      e.preventDefault()
      if (!e.repeat) aimTarget()
      return
    }
    if (!e.repeat && e.code === 'KeyL') return lake()
    if (!e.repeat && e.code === 'KeyN') return switchPace()
    if (e.code === 'KeyP' && !e.repeat) practice()
    if (e.code === 'KeyG' && !e.repeat) trackHunt()
    if (e.code === 'KeyI') {
      e.preventDefault()
      keys.add(e.code)
      inspect(true)
      return
    }
    if (!e.repeat && e.code === 'KeyM') atlas()
    if (!e.repeat && e.code === 'KeyH') goHome()
    if (!e.repeat && e.code === 'KeyC') customize()
    if (e.code === 'KeyB' && !e.repeat) journal()
    if (e.code === 'KeyQ' && !e.repeat) strike()
    if (e.code === 'Space') e.preventDefault()
    keys.add(e.code)
    if (!e.repeat) {
      if (e.code === 'KeyJ') openEast()
      if (e.code === 'KeyT') strike(true)
      if (e.code === 'KeyX') evade()
      if (e.code === 'KeyV') heal()
      if (e.code === 'KeyE') action()
      if (e.code === 'Space') jump()
      if (e.code === 'KeyR') resetCam()
      if (e.code === 'KeyF') toggleMouse()
      if (e.code === 'Escape' && document.pointerLockElement === canvas) {
        document.exitPointerLock()
        return
      }
      if (e.code === 'Escape') settings()
    }
  })
  window.addEventListener('keyup', (e) => {
    keys.delete(e.code)
    if (!shooting && e.code === 'KeyI') inspect(false)
  })
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) release()
  })
  const pad = $('stick')
  function joystick(e) {
    const rect = pad.getBoundingClientRect(),
      x = e.clientX - rect.left - rect.width * 0.5,
      z = e.clientY - rect.top - rect.height * 0.5
    const len = Math.max(36, Math.hypot(x, z))
    stick.x = x / len
    stick.z = z / len
    $('knob').style.transform =
      'translate(' + stick.x * 35 + 'px,' + stick.z * 35 + 'px)'
  }
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId)
    joystick(e)
  }
  pad.onpointermove = (e) => {
    if (pad.hasPointerCapture(e.pointerId)) joystick(e)
  }
  pad.onlostpointercapture = () => {
    stick.x = stick.z = 0
    $('knob').style.transform = ''
  }
  const locked = () => document.pointerLockElement === canvas
  function toggleMouse() {
    if (locked()) {
      document.exitPointerLock()
      return
    }
    if (!canvas.requestPointerLock) {
      toast('Kéo chuột trái để xoay góc nhìn')
      return
    }
    try {
      canvas
        .requestPointerLock()
        ?.catch(() => toast('Kéo chuột trái để xoay góc nhìn'))
    } catch {
      toast('Kéo chuột trái để xoay góc nhìn')
    }
  }
  document.addEventListener('pointerlockchange', () => {
    keys.delete('mouseGuard')
    drag = null
    $('aim').hidden = inspecting
    $('mouseHint').textContent = locked() ? 'Thả chuột' : 'Khóa chuột'
    $('look').textContent = locked() ? 'Di chuột để nhìn' : 'Nhấp để nhìn'
    if (locked()) guideYaw = null
  })
  function orbit(x, y) {
    if (watching || (focus.target && !shooting)) return
    guideYaw = null
    const speed = lookScale(fov)
    yaw -= x * speed
    pitch = clamp(pitch + y * speed, -1.37, 1.42)
  }
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onmousedown = (e) => {
    if (shooting || vista) return
    if (e.button === 2 && !state.stroll) {
      keys.add('mouseGuard')
    }
    if (!state.stroll && locked() && e.button === 0) strike()
  }
  window.addEventListener('mouseup', (e) => {
    if (e.button === 2) keys.delete('mouseGuard')
  })
  document.addEventListener('mousemove', (e) => {
    if (locked()) orbit(e.movementX, e.movementY)
  })
  canvas.onpointerdown = (e) => {
    if (watching) return watchSunset(false)
    if (locked() && vista?.draw && !shooting && e.button === 0) return cast()
    if (locked() || e.button !== 0 || drag) return
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }
  }
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id || locked()) return
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 4) return
    drag.moved = true
    orbit(dx, dy)
    drag.x = e.clientX
    drag.y = e.clientY
  }
  canvas.onpointerup = (e) => {
    if (!drag || e.pointerId !== drag.id) return
    const tap =
      !drag.moved &&
      e.button === 0 &&
      (shooting || vista?.draw || e.pointerType === 'mouse')
    drag = null
    if (shooting && tap) $('finder').classList.toggle('clear')
    else if (tap && vista?.draw)
      cast(
        spell,
        (2 * e.clientX) / innerWidth - 1,
        1 - (2 * e.clientY) / innerHeight,
      )
    else if (tap && !locked() && !shooting) toggleMouse()
  }
  canvas.onlostpointercapture = (e) => {
    if (drag?.id === e.pointerId) drag = null
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    if (shooting) {
      fov = clamp(fov + e.deltaY * 0.035, 28, 88)
      $('lens').value = fov
      updateLens()
    } else if (inspecting)
      distance = clamp(
        distance + e.deltaY * (e.deltaMode ? 0.18 : 0.0028),
        1.7,
        5.2,
      )
    else {
      fov = clamp(fov + e.deltaY * 0.031, 47, 86)
      updateLens()
    }
  }
  const holding = () => keys.has('mouseGuard') || keys.has('block')
  function direction() {
    const move = (a, b) => +(keys.has(a) || keys.has(b))
    const x = move('KeyD', 'ArrowRight') - move('KeyA', 'ArrowLeft') + stick.x
    const z = move('KeyS', 'ArrowDown') - move('KeyW', 'ArrowUp') + stick.z
    return movement(x, z, yaw, {
      working: job > 0 && clip !== 'strike',
      blocking: holding(),
      sprint: keys.has('ShiftLeft') || keys.has('ShiftRight'),
    })
  }
  function step(dt) {
    jumpAge += dt
    const oldLoss = f.loss,
      oldPhase = f.phase
    advance(f, dt, state.stroll)
    if (oldLoss !== f.loss) toast('Rào hở · Mất 1 quả bí')
    if (oldPhase !== f.phase) {
      note(770)
      toast('Bí đã chín · Về vườn thu hoạch')
    }
    if (stamp !== Math.floor(clock * 4)) {
      stamp = Math.floor(clock * 4)
      update()
      if (clock - lastSave > 1) {
        persist()
        lastSave = clock
      }
    }
    wheelStep(waterWheel, dt, 0.41 + 0.047 * Math.cos(clock * 0.73))
    clock += dt

    // Pause only the combat simulation on contact. Farming uses real game time.
    if (combat.freeze > 0) {
      const pause = Math.min(combat.freeze, dt)
      combat.freeze -= pause
      dt -= pause
      if (dt <= 0) return
    }
    if (follow(focus, monster, p, yaw, pitch, dt)) {
      yaw = focus.yaw
      pitch = focus.pitch
    }
    job = Math.max(0, job - dt)
    flash = Math.max(0, flash - dt)
    if (notice > 0 && (notice -= dt) <= 0) $('toast').style.opacity = 0
    const swing = advanceFighter(
      combat,
      dt,
      holding() && !job,
      Math.floor(east.xp / 2),
    )
    const lesson = drill(combat, p, dt, yaw, holding() && !job)
    if (lesson) {
      toast(lesson)
      note(combat.counter ? 840 : 310, 0.12)
    }
    if (swing) impact(swing)
    let { dx, dz } = direction()
    if (combat.roll) {
      const speed = 5 + combat.roll * 20
      dx = combat.vx * speed
      dz = combat.vz * speed
    } else if (job && clip === 'strike') {
      dx *= 0.43
      dz *= 0.43
    }
    if (focus.target && !combat.roll && dist(p, focus.target) < 1.15) {
      const forward = dx * Math.sin(yaw) + dz * Math.cos(yaw)
      if (forward < 0) {
        dx -= forward * Math.sin(yaw)
        dz -= forward * Math.cos(yaw)
      }
    }
    if (dx || dz) guideYaw = null
    if (guideYaw !== null) {
      const s = 1 - Math.exp(-dt * 7)
      yaw += Math.atan2(Math.sin(guideYaw - yaw), Math.cos(guideYaw - yaw)) * s
      pitch += (guidePitch - pitch) * s
    }
    steer(p, dx, dz, dt)
    integrate(p, dt)
    if (monster && !state.stroll) {
      const returning = monster.away > 0
      const loss = tick(
        monster,
        p,
        dt,
        holding() && !job,
        yaw,
        tracking === 'hunt',
        combat,
      )
      if (returning && !monster.away && !engaged(monster)) focus.target = null
      if (loss < 0) {
        combat.shake = 0.09
        note(loss === -2 ? 840 : 390, 0.13)
        if (loss === -2) east.xp = Math.min(12, east.xp + 1)
        toast(loss === -2 ? 'Đỡ hoàn hảo · Q phản công!' : 'Đỡ thành công')
      }
      if (loss > 0) {
        health -= loss
        combat.shake = 0.2
        note(105, 0.17)
        $('wound').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480 })
        if (health <= 0) {
          Object.assign(p, body(-0.36, 3.85))
          health = 100
          monster = current()
          focus.target = null
          Object.assign(combat, fighter())
          job = 0
          toast('Bạn đã kiệt sức · Trở về vườn, giữ nguyên vật phẩm')
          persist()
        }
      }
    }
    if (!engaged(monster)) health = Math.min(100, health + dt * 6)
    phase += Math.hypot(p.vx, p.vz) * dt * 3.18
    growth +=
      ((f.phase === 'grow'
        ? 0.11 + (0.89 * f.age) / duration(f)
        : f.phase === 'ripe'
          ? 1
          : 0.001) -
        growth) *
      (1 - Math.exp(-dt * 4))
  }
  const marker = new T.Vector3()
  let lastDepth = -1,
    npcTurn = 0.58,
    lastHint = ''
  const npcBounds = new T.Sphere(new T.Vector3(npc.x, npc.y + 1, npc.z), 1.6)
  function draw(dt) {
    const visibleMonster = state.stroll ? null : monster
    paintMonster(visibleMonster, p, clock)
    renderEast(p)
    const fighting = battleHud(
      visibleMonster,
      combat,
      health,
      east.soup,
      focus,
      p,
    )
    landscape(clock)
    tickWorld(clock, growth, waterWheel.angle, f, flash)
    const gaze =
      Math.hypot(p.x - npc.x, p.z - npc.z) < 3.4
        ? Math.atan2(p.x - npc.x, p.z - npc.z)
        : 0.58
    npcTurn +=
      Math.atan2(Math.sin(gaze - npcTurn), Math.cos(gaze - npcTurn)) *
      (1 - Math.exp(-dt * 4.5))
    const block = holding() && !job
    const pace = clamp(Math.hypot(p.vx, p.vz) * 0.32, 0, 1)
    const bend = job ? Math.sin((Math.PI * job) / span) : 0
    const motion = job ? clip : jumpAge < 0.72 ? 'jump' : null
    walkY =
      state.stroll && p.grounded && !reducedMotion.matches && !shooting
        ? walkingHeight(walkY ?? p.y, p.y, dt)
        : p.y
    cam.position.set(
      p.x,
      walkY +
        1.586 +
        (state.stroll || reducedMotion.matches
          ? 0
          : 0.018 * pace * Math.sin(phase * 2)) -
        0.29 * bend,
      p.z,
    )
    cam.rotation.set(-pitch - 0.096 * bend, yaw, 0, 'YXZ')
    hero.root.visible = inspecting
    hero.shadow.visible = inspecting
    if (inspecting) {
      const walking = Math.hypot(p.vx, p.vz) > 0.22
      const target = focus.target
        ? yaw + Math.PI
        : walking && !(job && clip === 'strike')
          ? Math.atan2(p.vx, p.vz)
          : block || job
            ? flash
              ? facing
              : yaw + Math.PI
            : facing
      facing +=
        Math.atan2(Math.sin(target - facing), Math.cos(target - facing)) *
        (1 - Math.exp(-dt * 14))
      hero.pose(
        clock,
        dt,
        p,
        facing,
        Number(block),
        bend,
        motion,
        job ? 1 - job / span : jumpAge / 0.72,
        combat.variant,
      )
      const tilt = clamp(
        pitch + (shooting ? 0.08 : fighting ? 0.32 : 0.19),
        -0.21,
        1.16,
      )
      const shoulder = fighting ? 0.4 : 0
      const vx = Math.sin(yaw) * Math.cos(tilt) + shoulder * Math.cos(yaw),
        vz = Math.cos(yaw) * Math.cos(tilt) - shoulder * Math.sin(yaw),
        vy = Math.sin(tilt)
      const height = p.y + 1.05
      let reach = distance
      for (let d = 0.22; d < distance; d += 0.1) {
        const x = p.x + vx * d,
          z = p.z + vz * d,
          y = height + vy * d
        if (
          y < ground(x, z) + 0.19 ||
          solids.some(
            (o) => contact(x, z, 0.16, o) && o.h + ground(o.x, o.z) > y - 0.13,
          )
        ) {
          reach = Math.max(0.18, d - 0.11)
          break
        }
      }
      boom = shooting
        ? reach
        : Math.min(reach, boom + (reach - boom) * (1 - Math.exp(-dt * 10)))
      cam.position.set(p.x + vx * boom, height + vy * boom, p.z + vz * boom)
      cam.rotation.set(-tilt, yaw + shoulder * 0.56, 0, 'YXZ')
      if (boom < 0.64) {
        hero.root.visible = false
        cam.position.set(p.x, p.y + 1.586, p.z)
        cam.rotation.set(-pitch, yaw, 0, 'YXZ')
      }
    }
    if (!reducedMotion.matches)
      cam.rotation.z +=
        combat.shake * 0.062 * Math.sin(clock * 64) +
        combat.roll * 0.13 * Math.sin(combat.roll * 11.22)
    cam.updateMatrixWorld()
    targetHud(monster, focus, cam, marker)

    if (!shooting) {
      const [key, tip] = objective()
      if (!state.stroll || tracking) {
        const spot =
            key === 'hunt' && p.x < 8.6
              ? {
                  x: 6.11,
                  z: -3.33,
                  aim: [p.x < 3.3 ? 3.5 : 8.8, -3.33],
                  label: 'Qua cầu',
                }
              : spots[key],
          aim = spot.aim
        marker
          .set(
            aim[0],
            ground(...aim) +
              (key === 'trade' || key === 'practice' ? 2.06 : 1.31) +
              Math.sin(clock * 3) * 0.065,
            aim[1],
          )
          .project(cam)
        $('tag').hidden = !!fighting
        const behind = marker.z > 1
        $('tag').style.left =
          clamp(
            (behind ? (marker.x > 0 ? 0 : 1) : marker.x * 0.5 + 0.5) *
              innerWidth,
            46,
            innerWidth - 46,
          ) + 'px'
        $('tag').style.top =
          clamp(
            (behind ? 0.56 : 0.5 - marker.y * 0.5) * innerHeight,
            119,
            innerHeight - 80,
          ) + 'px'
        const meters = Math.round(dist(p, spot))
        const label = meters > 2 ? spot.label + ' · ' + meters + ' m' : ''
        if ($('label').textContent !== label) $('label').textContent = label
      }
      const close =
        tracking && pending && dist(p, spots[key]) <= 1.65 ? tracking : nearby()
      $('action').hidden = !close || !!fighting || !!combat.practice
      const hint = job
        ? 'Đang thực hiện…'
        : close === key
          ? tip
          : sites[close]?.label ||
            {
              garden: 'Chăm vườn',
              wood: 'Nhặt gỗ',
              practice: state.stroll ? 'Ghé sân tập' : 'Tập ra đòn · P tập đỡ',
              quarry: 'Lấy đá',
              plot: 'Xây nhà',
              trade: 'Gặp An',
              gear: 'Lấy bánh răng',
              mill: 'Sửa guồng',
              tower: 'Đọc bia',
              shrine: 'Mở ấn',
            }[close] ||
            ''
      if (lastHint !== hint) $('hint').textContent = lastHint = hint
    }
    // Reflections and shadow maps need geometry outside the camera.
    const frustum = scene.userData.cullStatic(
      mode === 2 || renderer.shadowMap.needsUpdate ? null : cam,
    )
    an.root.visible = an.shadow.visible =
      dist(p, npc) < 16 && (!frustum || frustum.intersectsSphere(npcBounds))
    const full = shooting || mode === 2
    scene.userData.windowDetail(cam, full)
    if (an.root.visible) {
      an.setDistant(
        !full &&
          dist(cam.position, npc) * Math.tan((cam.fov * Math.PI) / 360) > 2.75,
      )
      an.pose(clock, dt, npc, npcTurn)
    }
    scene.userData.renderWater(clock, mode === 2 ? 2 : 1, shooting)
    if (mode === 2 && clock - lastDepth > 0.12) {
      renderer.shadowMap.needsUpdate = true
      lastDepth = clock
    }
    renderer.render(scene, cam)
    if (!shooting && !inspecting && !state.stroll)
      (hands ??= equipment())(
        renderer,
        dt,
        block,
        bend,
        phase,
        pace,
        flash,
        motion,
        job ? 1 - job / span : Math.min(1, jumpAge / 0.72),
        combat.variant,
      )
  }
  let last = 0,
    acc = 0,
    frames = 0,
    elapsed = 0,
    fps = 0
  function stats() {
    return (
      fps +
      ' FPS  ·  ' +
      renderer.info.render.calls +
      ' lượt vẽ  ·  ' +
      Math.round(renderer.info.render.triangles / 1000) +
      'k tam giác  ·  ' +
      canvas.width +
      ' × ' +
      canvas.height
    )
  }
  function drawView(dt) {
    const v = visitor
    if (vista.draw) {
      const third = shooting ? portrait : deckView || watching
      const t = skyTime - watchStart
      hero.setDistant(!shooting && third && mode !== 2)
      vista.draw(
        renderer,
        cam,
        hero,
        v,
        skyTime,
        dt,
        watching ? 0.06 + 0.095 * Math.sin(t * 0.093) : yaw,
        watching ? -0.045 + 0.023 * Math.sin(t * 0.17) : pitch,
        shooting,
        third,
        mode === 1 || (mode === 0 && dpr < 0.84),
        watching,
        state,
        reducedMotion.matches,
      )
      if (enabled) vista.listen(sound, v, state)
      return
    }
    hero.root.visible = hero.shadow.visible = portrait
    walkY =
      reducedMotion.matches || shooting
        ? v.y
        : walkingHeight(walkY ?? v.y, v.y, dt)
    cam.position.set(v.x, walkY + 1.59, v.z)
    cam.rotation.set(-pitch, yaw, 0, 'YXZ')
    if (portrait) {
      hero.pose(skyTime, dt, { ...v, vx: 0, vz: 0 }, yaw + Math.PI)
      hero.shadow.position.y = v.y + 0.028
      const d = 3.6,
        tilt = clamp(pitch + 0.12, -0.17, 0.91)
      const x = v.x + d * Math.sin(yaw) * Math.cos(tilt),
        z = v.z + d * Math.cos(yaw) * Math.cos(tilt)
      cam.position.set(
        x,
        Math.max(
          elevation(state.trip.place, x, z) + 0.28,
          v.y + 1.15 + d * Math.sin(tilt),
        ),
        z,
      )
      cam.rotation.set(-tilt, yaw, 0, 'YXZ')
    }
    vista.animate(cam, skyTime, shooting)
    renderer.render(vista.scene, cam)
  }
  function frame(now) {
    requestAnimationFrame(frame)
    // The first animation timestamp can predate synchronous shader compilation.
    if (now <= last) return
    const seconds = (now - last) * 0.001
    last = now
    if (preview && !document.hidden) {
      preview(Math.min(seconds, 0.1))
      return
    }
    if (dialog.open || document.hidden) {
      elapsed = frames = 0
      return
    }
    const dt = clamp(seconds, 0, 0.1)
    renderer.info.autoReset = false
    renderer.info.reset()
    if (vista) {
      if (!reducedMotion.matches) skyTime += dt
      if (!shooting) {
        const id = state.trip.place
        if (id === lakeId) {
          const axis = (a, b) => +(keys.has(a) || keys.has(b))
          const forward =
            axis('KeyW', 'ArrowUp') - axis('KeyS', 'ArrowDown') - stick.z
          const turn =
            axis('KeyD', 'ArrowRight') - axis('KeyA', 'ArrowLeft') + stick.x
          if (visitor.ashore) {
            const { dx, dz } = direction()
            walkIsland(visitor, watching ? 0 : dx, watching ? 0 : dz, dt)
            vista.avoid(visitor)
          } else
            yaw += row(
              visitor,
              watching ? 0 : forward,
              watching ? 0 : turn,
              dt,
              reducedMotion.matches,
            )
          pierLabel()
        } else {
          const { dx, dz } = direction()
          moveVisitor(visitor, id, dx, dz, dt)
        }
        const echo = findEcho(id, visitor.x, visitor.z, state.echoes)
        if (echo) {
          state.echoes = echo.found
          const mask = trailMask(id, state.echoes)
          vista.mark(mask)
          if (mask === 7)
            trails[id].forEach(([, , , tone], i) => note(tone, 1.2, i * 0.32))
          else note(echo.tone, 0.82)
          toast(mask === 7 ? 'Ba nốt nhạc · ' + places[id] : echo.name)
          persist()
        }
        advance(f, dt, state.stroll)
        clock += dt
        if (clock - lastSave > 1) {
          persist()
          lastSave = clock
        }
        if (notice > 0 && (notice -= dt) <= 0) $('toast').style.opacity = 0
      }
    } else if (!shooting) acc += dt
    while (acc > 0) {
      const slice = Math.min(acc, 1 / 90)
      step(slice)
      acc -= slice
    }
    frames++
    elapsed += seconds
    if (elapsed >= (fps === 0 ? 1 : 2)) {
      fps = Math.round(frames / elapsed)
      if (!shooting && mode === 0 && frames > 1) {
        const old = dpr
        dpr = budget(mode, dpr, fps)
        if (old !== dpr) resize()
      }
      frames = elapsed = 0
    }
    // Resizing clears the buffer, so render after any resolution change.
    if (vista) drawView(dt)
    else draw(shooting ? 0 : dt)
  }
  if (saveWarning) $('storage').textContent = 'Không đọc được tiến trình'
  travel(state.rest ? 0 : state.trip.place, true)
  if (vista) drawView(0)
  else draw(0)
  $('load').hidden = true
  if (state.rest === 'choose') chooseRest(true)
  else if (state.rest) restView(state.rest, true)
  last = performance.now()
  requestAnimationFrame(frame)
}
try {
  boot()
} catch (e) {
  $('load').textContent =
    'Không mở được cảnh 3D. Hãy bật WebGL 2 và tăng tốc đồ họa trong trình duyệt. ' +
    e.message
  console.error(e)
}
