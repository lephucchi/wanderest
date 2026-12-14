// Synthesize a stereo bed locally. No media requests or looping samples.
export function soundscape(ctx) {
  const master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
  const noise = ctx.createBuffer(2, ctx.sampleRate * 4, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const samples = noise.getChannelData(c)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  }
  const sources = []
  function bed(hz, q) {
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain()
    source.buffer = noise
    source.loop = true
    filter.type = 'lowpass'
    filter.frequency.value = hz
    filter.Q.value = q
    gain.gain.value = 0
    source.connect(filter).connect(gain).connect(master)
    source.start(0, Math.random() * 3)
    sources.push(source)
    return gain.gain
  }
  const breeze = bed(420, 0.7),
    waves = bed(1400, 1.25),
    rain = bed(6800, 0.54),
    splash = bed(2600, 1)
  function chirp(start, end, volume, seconds, pan = 0, delay = 0) {
    const now = ctx.currentTime + delay,
      osc = ctx.createOscillator(),
      amp = ctx.createGain(),
      stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    osc.frequency.setValueAtTime(start, now)
    osc.frequency.exponentialRampToValueAtTime(end, now + seconds)
    amp.gain.setValueAtTime(0.0001, now)
    amp.gain.exponentialRampToValueAtTime(volume, now + 0.014)
    amp.gain.exponentialRampToValueAtTime(0.0001, now + seconds)
    osc.connect(amp).connect(stereo).connect(master)
    osc.start(now)
    osc.stop(now + seconds)
  }
  let step = 0,
    nextCall = 0,
    nextDrop = 0,
    lastStroke = 0,
    lastUpdate = -1
  function wash(strength) {
    splash.cancelScheduledValues(ctx.currentTime)
    splash.setTargetAtTime(strength, ctx.currentTime, 0.032)
    splash.setTargetAtTime(0.0001, ctx.currentTime + 0.084, 0.135)
  }
  return {
    cast(kind, chime) {
      if (chime)
        for (const [i, hz] of [392, 587, 784, 1175].entries())
          chirp(hz, hz * 0.998, 0.066, 2.2, (i - 1.5) * 0.28, i * 0.105)
      wash([0.32, 0.13, 0.41, 0.21][kind])
      const hz = [130, 960, 77, 330][kind]
      chirp(hz, hz * [0.23, 1.8, 0.55, 2.2][kind], 0.12, 1)
      chirp(hz * 2, hz * 0.6, 0.055, 0.63, 0.26, 0.085)
    },
    quiet() {
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.04)
    },
    update(v, dawn, wet) {
      const t = ctx.currentTime
      if (t - lastUpdate < 0.07) return
      lastUpdate = t
      master.gain.setTargetAtTime(0.55, t, 0.15)
      breeze.setTargetAtTime(
        0.125 + 0.044 * Math.sin(0.41 * t) + 0.037 * Math.cos(0.67 * t),
        t,
        0.26,
      )
      waves.setTargetAtTime(
        (v.ashore ? 0.028 : 0.062) * (0.95 + 0.45 * Math.sin(1.65 * t)),
        t,
        0.18,
      )
      rain.setTargetAtTime(wet ? 0.104 : 0, t, 0.35)
      if (v.ashore && Math.hypot(v.vx, v.vz) > 0.8 && t > step) {
        step = t + 0.37
        wash(0.055)
        chirp(148, 57, 0.046, 0.11)
      }
      const stroke = Math.sin(v.cycle)
      if (!v.ashore && v.effort > 0.3 && stroke > 0 && lastStroke <= 0) {
        wash(0.205)
        chirp(178, 103, 0.032, 0.29)
      }
      lastStroke = stroke
      if (t > nextDrop) {
        nextDrop = t + (wet ? 0.09 : 1.1) + Math.random() * (wet ? 0.16 : 2)
        const f = wet ? 980 : 350
        chirp(
          f + Math.random() * f,
          f * 2.5,
          0.012,
          wet ? 0.085 : 0.16,
          Math.random() * 2 - 1,
        )
      }
      if (t > nextCall) {
        nextCall = t + 4 + Math.random() * 8
        const pan = Math.random() * 1.8 - 0.9
        if (!wet) {
          const f = dawn ? 2380 : 1140
          chirp(f, f * 1.33, 0.024, 0.28, pan)
          chirp(f * 1.39, f * 0.85, 0.016, 0.39, pan, 0.24)
        }
      }
    },
    dispose() {
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.025)
      for (const s of sources) s.stop(ctx.currentTime + 0.15)
      setTimeout(() => master.disconnect(), 250)
    },
  }
}
