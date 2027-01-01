// Short, non-musical bubbles and a filtered splash synthesized at the gesture.
export function waterSounds() {
  let context, master, hiss
  let on = true
  function unlock() {
    if (!on || !window.AudioContext) return
    if (!context) {
      context = new AudioContext()
      master = context.createGain()
      master.gain.value = 0.32
      master.connect(context.destination)
      hiss = context.createBuffer(1, context.sampleRate * 0.38, context.sampleRate)
      const channel = hiss.getChannelData(0)
      for (let i = 0; i < channel.length; i++) channel[i] = (Math.random() - 0.5) * 2
    }
    if (context.state === 'suspended') context.resume()
  }
  function splash(size = 1) {
    if (!on || !context) return
    const time = context.currentTime
    const src = context.createBufferSource(),
      filter = context.createBiquadFilter(),
      gain = context.createGain()
    src.buffer = hiss
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1280, time)
    filter.frequency.exponentialRampToValueAtTime(260, time + 0.37)
    gain.gain.setValueAtTime(0.002, time)
    gain.gain.linearRampToValueAtTime(0.114 * size, time + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.37)
    src.connect(filter).connect(gain).connect(master)
    src.start(time)
  }
  function bubble(n = 1) {
    if (!on || !context) return
    for (let i = 0; i < n; i++) {
      const src = context.createOscillator(),
        gain = context.createGain()
      const start = context.currentTime + i * (0.052 + 0.027 * Math.random())
      const f = 360 + Math.random() * 420
      src.frequency.setValueAtTime(f, start)
      src.frequency.exponentialRampToValueAtTime(f * 1.74, start + 0.116)
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.linearRampToValueAtTime(0.22, start + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.23)
      src.connect(gain).connect(master)
      src.start(start)
      src.stop(start + 0.24)
    }
  }
  return {
    unlock,
    bubble,
    splash,
    get on() {
      return on
    },
    toggle() {
      on = !on
      unlock()
      if (master) master.gain.setTargetAtTime(on ? 0.32 : 0, context.currentTime, 0.01)
      if (on) bubble()
    },
  }
}
