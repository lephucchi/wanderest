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
import { route } from './guide.js'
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
    antialias: true,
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
  const tickWorld = world(scene, renderer),
    hands = equipment(),
    landscape = region(scene, state),
    an = person(scene, true)
  let hero = person(scene, false, state.style)
  const p = body(state.x, state.z),
    npc = body(...villager)
  trunk(npc.x, npc.z, 0.37, 1.95)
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
  let mode = 0,
    dpr = Math.min(1.4, devicePixelRatio),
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
    navigation = null,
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
    renderer.shadowMap.needsUpdate = true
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
  function guide(target, done) {
    const path = route(p, target)
    if (!path.length) {
      tracking = null
      update()
      toast('Hãy bước ra chỗ trống rồi thử lại')
      return
    }
    navigation = { path, done, timeout: 40 }
    toast('Đang đi tới nơi · Di chuyển để dừng')
  }
  function resize() {
    renderer.setPixelRatio(dpr)
    renderer.setSize(innerWidth, innerHeight, false)
    cam.aspect = innerWidth / innerHeight
    cam.fov = cam.aspect < 1 ? Math.min(92, fov + 12) : fov
    cam.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)
  function note(f = 440, len = 0.23) {
    if (!enabled) return
    const o = sound.createOscillator(),
      g = sound.createGain(),
      t = sound.currentTime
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
    yaw = innerWidth < innerHeight ? -0.57 : -0.196
    pitch = 0.035
    guideYaw = null
    fov = 71
    resize()
  }
  $('camera').onclick = resetCam
  function release() {
    keys.clear()
    inspect(false)

    stick.x = stick.z = 0
    $('knob').style.transform = ''
    drag = null
  }
  function modal(title, info, actions) {
    release()
    if (document.pointerLockElement === canvas) document.exitPointerLock()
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
    Object.assign(state, { x: p.x, z: p.z, yaw })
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
    if (document.hidden) persist()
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
    if (tracking)
      return [
        tracking,
        tracking === 'plot'
          ? 'Về Đồi Mộc'
          : tracking === 'quarry'
            ? 'Lấy đá'
            : trail[state.story]?.[1] || 'Gặp An',
      ]
    return next(f)
  }
  function journey(key) {
    tracking = key
    update()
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
    navigation = null
    tracking = null
    const tasks = []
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
    const map = document.createElement('div')
    map.id = 'valleyMap'
    for (const [id, label] of Object.entries({
      tower: 'Tháp Gió',
      quarry: 'Mỏ đá',
      plot: 'Đồi Mộc',
      garden: 'Vườn',
      shrine: 'Đền cổ',
      gear: 'Cầu',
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
          advance(f, 20)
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
          : 'Nghỉ giúp cây lớn nhanh. Rào và nước vẫn tiêu hao.'),
      tasks,
    )
  }
  function goHome() {
    if (!job && !dialog.open) {
      navigation = null
      journey('plot')
    }
  }
  $('map').onclick = atlas
  let preview = null
  function chooseRest(end) {
    dialog.oncancel = end ? (e) => e.preventDefault() : null
    const options = [
      ['18:00 · Ngắm hoàng hôn', () => restView('sunset', end)],
      ['22:00 · Ngắm trời sao', () => restView('stars', end)],
    ]
    if (!end) options.push(['Quay lại'])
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
    const vista = overlook(renderer, state.style, night)
    $('ui').hidden = true
    preview = vista.draw
    function leave() {
      preview = null
      vista.dispose()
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
      draw(0)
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
        [end ? 'Bắt đầu vụ ' + f.season : 'Về vườn', finish],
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
    navigation = null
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
          hero.dispose()
          hero = person(scene, false, draft)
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
      'Bấm E hoặc nút giữa màn hình để làm bước tiếp theo. Nhấn B để mở sổ tay, chăm rào và nhận việc. Q để tập ra đòn. Dùng WASD để đi hoặc dừng dẫn đường. Nhấp vào cảnh để nhìn bằng chuột, F để thả. Giữ I để chơi góc thứ ba. Shift để chạy, Space để nhảy, R để đặt lại góc nhìn.',
      [
        ['Tiếp tục'],
        [
          'Hình ảnh · ' + ['Tự động', 'Tiết kiệm', 'Chi tiết cao'][mode],
          () => {
            mode = (mode + 1) % 3
            dpr = [
              Math.min(1.4, devicePixelRatio),
              0.8,
              Math.min(2, devicePixelRatio),
            ][mode]
            resize()
            settings()
          },
        ],
        ['Ngoại hình · C', customize],
        ['Bản đồ · M', atlas],
        ['Xây nhà · H', goHome],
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
    $('guardXP').textContent = f.trained + ' / 3'
    $('farmXP').textContent = f.xp + ' XP'
    $('orange').style.width = (f.trained / 3) * 100 + '%'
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
  function visit(place, done) {
    const spot = spots[place]
    const arrive = () => {
      face(...spot.aim, 0.22)
      done()
    }
    if (Math.hypot(p.x - spot.x, p.z - spot.z) < 1.35) arrive()
    else guide(spot, arrive)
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
        'Một lần tưới giữ ẩm khoảng 60 giây. Bí hổ phách cần tưới thêm hoặc sửa guồng nước.',
        [
          ['Bí mật · 43 giây · 2 xu/quả', () => apply('early')],
          ['Hổ phách · 72 giây · 4 xu/quả', () => apply('amber')],
        ],
      )
      return
    }
    if (f.phase === 'soil') apply('soil')
    else if (f.phase === 'ripe') apply('harvest')
    else if (f.water <= 0) apply('water')
    else if (!f.fence) apply('build')
    else if (f.fence < 35) apply('fix')
    else journal()
  }
  function action() {
    if (dialog.open || job || !p.grounded) return
    if (navigation) {
      tracking = null
      navigation = null
      guideYaw = null
      toast('Đã dừng dẫn đường')
      return
    }
    if (tracking) {
      journey(tracking)
      return
    }
    const key = objective()[0]
    if (key === 'practice' && Math.hypot(p.x + 1.34, p.z + 5.44) < 1.92) {
      strike()
      return
    }
    visit(key, () => task(key))
  }
  function journal() {
    if (job || dialog.open) return
    navigation = null
    tracking = null
    const jobs = [
      ['Bản đồ & nhiệm vụ · M', atlas],
      ['Nhà của tôi · H', goHome],
      ['Ngoại hình · C', customize],
      ['Dừng chân · Ngắm hồ', () => chooseRest(false)],
    ]
    const garden = (label, key) =>
      jobs.push([label, () => visit('garden', () => apply(key))])
    if (f.fence > 0 && f.fence < 99) garden('Sửa rào · 1 gỗ / +55%', 'fix')
    if (!f.fence) garden('Dựng rào · 3 gỗ', 'build')
    if (f.fence && !f.reinforced) garden('Gia cố lâu bền · 5 xu', 'upgrade')
    if (f.phase === 'grow' && f.water < 99) garden('Tưới thêm', 'water')
    for (const [id, label] of [
      ['wood', 'Nhặt gỗ khô'],
      [
        f.quest === 0 ? 'gear' : 'mill',
        f.quest ? 'Lắp bánh răng' : 'Qua cầu tìm bánh răng',
      ],
      ['practice', 'Sân tập · Q ra đòn'],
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
        (f.quest === 2
          ? 'Đã mở tưới tự động. '
          : 'Sửa guồng để tưới tự động. ') +
        'Mất 1 quả mỗi 13 giây vườn thiếu rào, tối đa 3 quả. ' +
        (f.loss ? 'Đã mất ' + f.loss + ' quả.' : ''),
      [...jobs, ['Quay lại']],
    )
  }
  $('book').onclick = journal
  function strike() {
    if (job || !p.grounded || dialog.open) return
    play('strike', 0.67)
    if (Math.hypot(p.x + 1.34, p.z + 5.44) < 1.92) {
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
  function jump() {
    if (p.grounded && !job && !navigation) {
      jumpAge = 0
      p.vy = 5.75
      p.grounded = false
      note(278, 0.12)
    }
  }
  $('jump').onclick = jump
  $('action').onclick = action
  {
    const el = $('guard')
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId)
      keys.add('block')
      strike()
    }
    el.onlostpointercapture = () => keys.delete('block')
  }
  window.addEventListener('keydown', (e) => {
    if (dialog.open) return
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
    if (e.code === 'KeyI') inspect(false)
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
    guideYaw = null
    yaw -= x * 0.0024
    pitch = clamp(pitch + y * 0.0024, -1.37, 1.42)
  }
  canvas.oncontextmenu = (e) => e.preventDefault()
  canvas.onmousedown = (e) => {
    if (e.button === 2) {
      keys.add('mouseGuard')
      strike()
    }
    if (locked() && e.button === 0) action()
  }
  window.addEventListener('mouseup', (e) => {
    if (e.button === 2) keys.delete('mouseGuard')
  })
  document.addEventListener('mousemove', (e) => {
    if (locked()) orbit(e.movementX, e.movementY)
  })
  canvas.onpointerdown = (e) => {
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
    const tap = !drag.moved && e.button === 0 && e.pointerType === 'mouse'
    drag = null
    if (tap && !locked()) toggleMouse()
  }
  canvas.onlostpointercapture = (e) => {
    if (drag?.id === e.pointerId) drag = null
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    if (inspecting)
      distance = clamp(
        distance + e.deltaY * (e.deltaMode ? 0.18 : 0.0028),
        1.7,
        5.2,
      )
    else {
      fov = clamp(fov + e.deltaY * 0.031, 47, 86)
      resize()
    }
  }
  const holding = () =>
    keys.has('KeyQ') || keys.has('mouseGuard') || keys.has('block')
  function step(dt) {
    jumpAge += dt
    const oldLoss = f.loss,
      oldPhase = f.phase
    advance(f, dt)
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

    job = Math.max(0, job - dt)
    flash = Math.max(0, flash - dt)
    if (notice > 0 && (notice -= dt) <= 0) $('toast').style.opacity = 0
    const move = (a, b) => +(keys.has(a) || keys.has(b))
    const x = move('KeyD', 'ArrowRight') - move('KeyA', 'ArrowLeft') + stick.x
    const z = move('KeyS', 'ArrowDown') - move('KeyW', 'ArrowUp') + stick.z
    let { dx, dz } = movement(x, z, yaw, {
      working: job > 0,
      blocking: holding(),
      sprint: keys.has('ShiftLeft') || keys.has('ShiftRight'),
    })
    if (x || z) {
      guideYaw = null
      if (navigation) {
        navigation = null

        update()
        toast('Đã dừng dẫn đường')
      }
    }
    if (navigation) {
      const next = navigation.path[0]
      const X = next.x - p.x,
        Z = next.z - p.z,
        d = Math.hypot(X, Z)
      navigation.timeout -= dt
      if (navigation.timeout < 0) {
        navigation = null

        update()
        toast('Di chuyển bằng WASD để tiếp tục')
      } else if (d < 0.105) {
        navigation.path.shift()
        if (!navigation.path.length) {
          const done = navigation.done
          navigation = null
          p.vx = p.vz = 0
          done()
        }
      } else {
        const k = Math.min(3.2, d * 8) / d
        dx = k * X
        dz = k * Z
        face(next.x, next.z, 0.07)
      }
    }
    if (guideYaw !== null) {
      const s = 1 - Math.exp(-dt * 7)
      yaw += Math.atan2(Math.sin(guideYaw - yaw), Math.cos(guideYaw - yaw)) * s
      pitch += (guidePitch - pitch) * s
    }
    steer(p, dx, dz, dt)
    integrate(p, dt)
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
  function draw(dt) {
    landscape(clock)
    tickWorld(clock, growth, waterWheel.angle, f, flash)
    const gaze =
      Math.hypot(p.x - npc.x, p.z - npc.z) < 3.4
        ? Math.atan2(p.x - npc.x, p.z - npc.z)
        : 0.58
    npcTurn +=
      Math.atan2(Math.sin(gaze - npcTurn), Math.cos(gaze - npcTurn)) *
      (1 - Math.exp(-dt * 4.5))
    an.pose(clock, dt, npc, npcTurn)
    const block = holding() && !job
    const pace = clamp(Math.hypot(p.vx, p.vz) * 0.32, 0, 1)
    const bend = job ? Math.sin((Math.PI * job) / span) : 0
    const motion = job ? clip : jumpAge < 0.72 ? 'jump' : null
    cam.position.set(
      p.x,
      p.y + 1.586 + 0.018 * pace * Math.sin(phase * 2) - 0.29 * bend,
      p.z,
    )
    cam.rotation.set(-pitch - 0.096 * bend, yaw, 0, 'YXZ')
    hero.root.visible = inspecting
    hero.shadow.visible = inspecting
    if (inspecting) {
      const walking = Math.hypot(p.vx, p.vz) > 0.22
      const target = walking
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
      )
      const tilt = clamp(pitch + 0.19, -0.21, 1.16)
      const vx = Math.sin(yaw) * Math.cos(tilt),
        vz = Math.cos(yaw) * Math.cos(tilt),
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
            (o) => o.h + ground(o.x, o.z) > y - 0.13 && contact(x, z, 0.16, o),
          )
        ) {
          reach = Math.max(0.18, d - 0.11)
          break
        }
      }
      boom = Math.min(reach, boom + (reach - boom) * (1 - Math.exp(-dt * 10)))
      cam.position.set(p.x + vx * boom, height + vy * boom, p.z + vz * boom)
      cam.rotation.set(-tilt, yaw, 0, 'YXZ')
      if (boom < 0.64) {
        hero.root.visible = false
        cam.position.set(p.x, p.y + 1.586, p.z)
        cam.rotation.x = -pitch
      }
    }
    cam.updateMatrixWorld()
    for (const tree of scene.userData.crowns) tree.obj.visible = true
    const [key, tip] = objective(),
      spot = spots[key],
      aim = spot.aim
    marker
      .set(
        aim[0],
        (key === 'trade' || key === 'practice' ? 2.06 : 1.31) +
          Math.sin(clock * 3) * 0.065,
        aim[1],
      )
      .project(cam)
    $('tag').hidden = false
    const behind = marker.z > 1
    $('tag').style.left =
      clamp(
        (behind ? (marker.x > 0 ? 0 : 1) : marker.x * 0.5 + 0.5) * innerWidth,
        46,
        innerWidth - 46,
      ) + 'px'
    $('tag').style.top =
      clamp(
        (behind ? 0.56 : 0.5 - marker.y * 0.5) * innerHeight,
        119,
        innerHeight - 80,
      ) + 'px'
    const label = Math.hypot(p.x - spot.x, p.z - spot.z) > 3 ? spot.label : ''
    if ($('label').textContent !== label) $('label').textContent = label
    const hint = navigation
      ? 'Dừng di chuyển'
      : job
        ? 'Đang thực hiện…'
        : key === 'practice' && Math.hypot(p.x + 1.34, p.z + 5.44) < 1.92
          ? 'Tập ra đòn'
          : tip
    if (lastHint !== hint) $('hint').textContent = lastHint = hint
    const reflected = scene.userData.renderWater(
      clock,
      mode === 0 && dpr < 0.89 ? 1 : mode,
    )
    const moving =
      Math.hypot(p.vx, p.vz) > 1 ||
      job > 0 ||
      flash > 0 ||
      !p.grounded ||
      holding()
    const interval =
      mode === 2 ? 0.025 : mode === 1 ? 0.23 : moving ? 0.056 : 0.31
    if (clock < 0.33 || (!reflected && clock - lastDepth > interval)) {
      renderer.shadowMap.needsUpdate = true
      lastDepth = clock
    }
    renderer.render(scene, cam)
    if (!inspecting)
      hands(
        renderer,
        dt,
        block,
        bend,
        phase,
        pace,
        flash,
        motion,
        job ? 1 - job / span : Math.min(1, jumpAge / 0.72),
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
    acc += dt
    while (acc >= 1 / 90) {
      step(1 / 90)
      acc -= 1 / 90
    }
    draw(dt)
    frames++
    elapsed += seconds
    if (elapsed >= 2) {
      fps = Math.round(frames / elapsed)
      if (mode === 0 && fps > 55 && dpr < Math.min(devicePixelRatio, 1.39)) {
        dpr = Math.min(1.4, devicePixelRatio, dpr + 0.035)
        resize()
      }
      if (mode === 0 && frames > 1 && fps < 43 && dpr > 0.76) {
        dpr = Math.max(0.75, dpr * 0.84)
        resize()
      }
      frames = elapsed = 0
    }
  }
  if (saveWarning) $('storage').textContent = 'Không đọc được tiến trình'
  update()
  draw(0)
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
