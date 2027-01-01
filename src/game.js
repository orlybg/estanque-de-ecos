export const TAU = 2 * Math.PI
export const clamp = (n, a, b) => Math.max(a, Math.min(n, b))
export const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y)
export const STEP = 1 / 60
export const DELAY = 4
const samples = Math.round(DELAY / STEP)
export const chapters = ['El despertar', 'El eco', 'La floración']
const lessons = [
  // Coordinates relative to the playable rectangle, centered on the pond.
  [
    [
      [-0.159, -0.205],
      [0.218, -0.096],
      [0.106, 0.204],
    ],
    [
      [-0.297, 0.073],
      [-0.197, -0.204],
      [0.055, -0.139],
      [0.277, -0.232],
      [0.23, 0.174],
    ],
    [
      [-0.058, -0.242],
      [-0.284, -0.14],
      [-0.246, 0.154],
      [-0.033, 0.029],
      [0.14, 0.232],
      [0.294, 0.022],
      [0.18, -0.21],
    ],
  ],
  [
    [
      [-0.218, -0.083],
      [0.215, 0.106],
    ],
    [
      [0.235, -0.191],
      [-0.167, 0.173],
      [-0.26, -0.16],
      [0.239, 0.15],
    ],
    [
      [-0.254, 0.115],
      [0.073, -0.201],
      [0.271, 0.072],
      [-0.201, -0.174],
      [0.018, 0.214],
      [0.247, -0.114],
    ],
    [
      [-0.253, -0.123],
      [0.277, 0.082],
      [0.118, -0.234],
      [-0.098, 0.219],
      [0.253, -0.091],
      [-0.254, 0.08],
    ],
  ],
  [
    [[0.045, -0.01]],
    [
      [-0.181, -0.077],
      [0.18, 0.083],
    ],
    [
      [-0.186, 0.091],
      [0.016, -0.13],
      [0.206, 0.109],
    ],
    [
      [-0.164, -0.07],
      [0.19, 0.127],
      [-0.16, 0.09],
      [0.146, -0.1],
    ],
    [[0, 0]],
  ],
]
export const rounds = lessons.map((c) => c.length)
const point = (x, y, a = -0.55) => ({ x, y, a })
export function viewport(w, h) {
  const unit = Math.min(w / 9, h / 10)
  return { w: w / unit, h: h / unit, width: Math.min(w / unit, 18), height: Math.min(h / unit, 15), unit }
}

// Sum the signed angle swept round a bud. Cutting through its heart
// starts a fresh arc, so a straight stroke can't count as a circle.
export function winding(path, center, minimum = 0.22) {
  let total = 0,
    lo = 0,
    hi = 0,
    previous = null
  for (const p of path) {
    const x = p.x - center.x,
      y = p.y - center.y
    if (x * x + y * y < minimum * minimum) {
      previous = null
      total = lo = hi = 0
      continue
    }
    if (previous) {
      total += Math.atan2(previous.x * y - previous.y * x, previous.x * x + previous.y * y)
      lo = Math.min(total, lo)
      hi = Math.max(total, hi)
    }
    previous = { x, y }
  }
  return Math.max(hi - total, total - lo)
}

export class Pond {
  constructor(view, notify = () => {}) {
    this.view = view
    this.notify = notify
    this.reset()
  }
  reset() {
    this.clock = 0
    this.chapter = this.round = 0
    this.head = point(-this.view.width * 0.002, -0.023 * this.view.height)
    this.target = null
    this.pending = []
    this.moving = false
    this.started = false
    this.path = Array.from({ length: samples + 1 }, () => ({ ...this.head }))
    this.echo = this.path[0]
    this.echoMix = 0
    this.free = false
    this.nextBloom = 0
    this.transition = 0
    this.spawn()
  }
  resize(next) {
    const { width, height } = this.view
    for (const p of [this.head, ...this.path, this.target, ...this.pending, ...this.goals]) {
      if (!p) continue
      p.x *= next.width / width
      p.y *= next.height / height
      if (p.origin) {
        p.origin.x *= next.width / width
        p.origin.y *= next.height / height
      }
    }
    this.view = next
  }
  spawn() {
    this.age = 0
    this.index = 0
    this.done = 0
    this.crown = this.chapter === 2 && this.round === 4
    this.paired = this.chapter === 1 || (this.chapter === 2 && this.round === 3)
    const positions = lessons[this.chapter][this.round]
    this.goals = positions.map(([x, y], i) => ({
      x: x * this.view.width,
      y: y * this.view.height,
      kind:
        this.chapter === 0
          ? 'gold'
          : this.paired && i < (this.chapter === 1 ? positions.length : 2)
          ? i % 2 === 0
            ? 'blue'
            : 'gold'
          : 'bud',
      lit: 0,
      passed: false,
      complete: false,
      arc: 0,
      crown: this.crown,
    }))
    this.count = this.chapter === 1 ? positions.length / 2 : positions.length - (this.paired ? 1 : 0)
    this.notify('spawn')
  }
  get active() {
    return this.paired
      ? this.goals.slice(this.index, this.index + 2)
      : this.goals.slice(this.index).filter((g) => !g.complete)
  }
  // Keep the intermediate points of a fast stroke, even if the pointer
  // has already been lifted by the time the fish reaches the last turn.
  trace(x, y) {
    if (!this.target || (!this.moving && !this.pending.length && distance(this.head, this.target) < 0.01)) {
      this.aim(x, y)
      return
    }
    const { w, h } = this.view
    const p = point(clamp(x, -w / 2 + 0.18, w / 2 - 0.18), clamp(y, -h / 2 + 0.18, h / 2 - 0.18))
    if (distance(p, this.pending.at(-1) || this.target) < 0.054) return
    this.pending.push(p)
    if (this.pending.length > 240) this.pending.shift()
  }
  aim(x, y) {
    this.pending.length = 0
    const { w, h } = this.view
    this.target = point(clamp(x, -w / 2 + 0.18, w / 2 - 0.18), clamp(y, -h / 2 + 0.18, h / 2 - 0.18))
    this.started = true
  }
  tick() {
    this.clock += STEP
    this.age += STEP
    if (this.chapter) this.echoMix = Math.min(1, this.echoMix + STEP * 0.65)
    const p = this.head
    this.moving = false
    let remaining = STEP * 5.65
    while (this.target && remaining > 0.0001) {
      const t = this.target,
        d = distance(p, t)
      if (d > 0.001) {
        const travel = Math.min(d, remaining)
        const a = Math.atan2(t.y - p.y, t.x - p.x)
        const limit = (0.17 * travel) / (STEP * 5.65)
        p.a += clamp(Math.atan2(Math.sin(a - p.a), Math.cos(a - p.a)), -limit, limit)
        p.x += travel * Math.cos(a)
        p.y += travel * Math.sin(a)
        this.moving = true
        remaining -= travel
      }
      if (distance(p, t) > 0.001 || !this.pending.length) break
      this.target = this.pending.shift()
    }
    this.path.push({ ...p })
    this.path.shift()
    this.echo = this.path[0]
    if (this.free) {
      if (this.moving && this.clock > this.nextBloom) this.paint()
      return
    }
    if (this.transition > 0) {
      this.transition -= STEP
      if (this.transition <= 0) this.next()
      return
    }
    if (!this.started || this.age < 0.48) return
    if (this.paired) this.pair()
    else
      for (const g of this.active) {
        if (g.kind === 'gold' && distance(g, p) < 0.61) this.finish([g])
        if (g.kind === 'bud') {
          const arc = winding(this.path.slice(-Math.ceil(this.age / STEP)), g, g.crown ? 0.74 : 0.22)
          g.arc = Math.min(1, arc / (TAU * 0.84))
          if (g.arc >= 1) this.finish([g])
        }
      }
  }
  paint() {
    // A compact closed loop makes a flower. Measure area and centroid
    // from the polygon so a pause never adds weight to a single point.
    const path = this.path
    let far = false,
      still = 0
    for (let i = path.length - 3; i >= 0; i--) {
      still = distance(path[i], path[i + 1]) < 0.001 ? still + 1 : 0
      if (still * STEP > 0.4) break
      const d = distance(this.head, path[i])
      if (d > 1.25) far = true
      if (!far || d >= 0.55) continue
      const loop = path.slice(i)
      let twiceArea = 0,
        perimeter = 0,
        x = 0,
        y = 0
      for (let j = 0; j < loop.length; j++) {
        const a = loop[j],
          b = loop[(j + 1) % loop.length]
        const cross = a.x * b.y - a.y * b.x
        perimeter += distance(a, b)
        twiceArea += cross
        x += cross * (a.x + b.x)
        y += cross * (a.y + b.y)
      }
      // A semicircle that cuts across a previous straight line scores
      // about 0.75. A full circle scores 1, regardless of its size.
      if (TAU * Math.abs(twiceArea) < 0.78 * perimeter * perimeter) return
      const center = { x: x / (3 * twiceArea), y: y / (3 * twiceArea) }
      if (winding(loop, center) > TAU * 0.82) {
        this.notify('plant', center)
        this.nextBloom = this.clock + 1
      }
      return
    }
  }
  pair() {
    const [blue, gold] = this.active
    // In the later pairs the golden light rides a current once the
    // player crosses blue. Follow it until the echo catches up.
    if (gold.origin) {
      const u = clamp((this.clock - gold.driftStart) / 3.15, 0, 1)
      const k = u * u * (3 - 2 * u)
      gold.x = gold.origin.x * (1 - k * 0.61)
      gold.y = gold.origin.y * (1 - k * 0.61) + Math.sin(u * Math.PI) * 0.73
    }
    for (const g of [blue, gold]) {
      const actor = g === blue ? this.echo : this.head
      const near = distance(g, actor) < 0.69
      if (!g.lit && near) this.notify('lit', g)
      g.lit = near ? 1.65 : Math.max(0, g.lit - STEP)
    }
    if (!blue.passed && distance(this.head, blue) < 0.65) {
      blue.passed = true
      if (this.chapter === 1 && this.round >= 2 && !gold.origin) {
        gold.driftStart = this.clock
        gold.origin = point(gold.x, gold.y)
      }
      this.notify('pass', blue)
    }
    if (blue.passed && !blue.lit && !this.path.some((p) => distance(p, blue) < 0.7)) blue.passed = false
    if (blue.lit && gold.lit) {
      this.index += 2
      if (this.chapter === 2) this.paired = false
      this.finish([blue, gold])
    }
  }
  finish(group) {
    group.forEach((g) => {
      g.complete = true
      this.notify('catch', g)
    })
    this.done++
    if (this.done === this.count) {
      this.transition = this.round === rounds[this.chapter] - 1 ? 2.25 : 1.45
      this.notify('round')
    }
  }
  next() {
    this.transition = 0
    if (++this.round === rounds[this.chapter]) {
      if (this.chapter === 2) {
        this.free = true
        this.goals = []
        this.notify('end')
        return
      }
      this.round = 0
      this.chapter++
      this.notify('reveal')
    }
    this.spawn()
  }
  hint() {
    if (this.free) return 'Dibuja círculos para plantar más flores'
    if (this.transition > 0)
      return ['Las luces despiertan', 'Dos peces, un trazo', 'El estanque florece'][this.chapter]
    if (!this.chapter)
      return this.started ? 'Recoge las luces doradas' : 'Arrastra para guiar al koi hacia las luces'
    if (this.paired) {
      const [blue, gold] = this.active
      if (blue.lit) return '¡Lleva tu koi a la luz dorada!'
      if (blue.passed && gold.origin && this.clock - gold.driftStart < 3.15)
        return 'Sigue la luz dorada mientras llega tu eco'
      if (blue.passed)
        return gold.lit ? 'Quédate ahí hasta que llegue tu eco' : 'Ahora nada hasta la luz dorada'
      return 'Pasa por la luz azul y espera en la dorada'
    }
    if (this.crown) return 'Rodea los tres capullos de una sola vuelta'
    return this.count === 1 ? 'Dibuja un círculo alrededor del capullo' : 'Rodea cada capullo con tu estela'
  }
}
