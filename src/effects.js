import * as T from 'three'
import { TAU, clamp, distance } from './game.js'
import { mesh, arc, glow, glint, blob, grid, color, random, line, shade, sphere } from './art.js'
import { lotus } from './garden.js'
const { cos, sin, PI } = Math
const warm = 0xffca57,
  cool = 0x6aefff,
  rose = 0xff95bd
const ease = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3
const colors = { blue: cool, gold: warm, bud: rose }
function beacon(root, blue) {
  const light = new T.Group()
  root.add(light)
  const tint = blue ? cool : warm,
    deep = blue ? 0x199bff : 0xff9213
  const halo = glow(light, deep, 0.47, 2.08, 2.08, 0, 0.09, 0)
  glow(light, tint, 0.79, 0.88, 0.88, 0, 0.1, 0, 4)
  glow(light, tint, 0.72, 0.48, 0.48, 0, 0.11, 0, 5)
  const star = blob(light, glint, blue ? 0xdeffff : 0xfff5b7, 1, 0.4, 0.56, 0, 0.14, 0, 6, true)
  const center = mesh(
    light,
    sphere,
    new T.MeshBasicMaterial({ color: blue ? 0xe7ffff : 0xfffee5 }),
    0,
    0.14,
    0
  )
  center.scale.setScalar(0.071)
  const rim = arc(light, 0.382, tint, 0.8)
  const outer = arc(light, 0.473, tint, 0.51, 1.2, 3.7)
  const ripple = arc(light, 0.45, tint, 0.48)
  const orbits = []
  for (let j = 0; j < 4; j++) {
    const dot = blob(light, glint, tint, 1, 0.105, 0.131, 0, 0.12, 0, 4, true)
    orbits.push(dot)
  }
  return (g, t, index) => {
    light.visible = !!g
    if (!g) return
    const phase = t * 2.15 + index * 2.2
    light.position.set(g.x, 0.109 + 0.022 * sin(phase), g.y + 0.03)
    const age = t - g.born
    light.scale.setScalar(ease((age - index * 0.055) * 1.74) * (1 + 0.061 * sin(phase)))
    if (g.lit) light.scale.multiplyScalar(1.3)
    halo.material.opacity = g.lit ? 0.82 : 0.41 + 0.086 * sin(phase)
    star.rotation.y = 0.24 * sin(phase * 0.6)
    star.scale.set(0.46 + 0.077 * cos(phase), 1, 0.61 + 0.073 * sin(phase))
    outer.rotation.y = phase * 0.36
    rim.material.opacity = 0.74 + 0.23 * sin(phase + 0.5)
    const u = (t * 0.54 + index * 0.27) % 1
    ripple.scale.setScalar(0.81 + 0.94 * u)
    ripple.material.opacity = 0.44 * (1 - u)
    orbits.forEach((m, j) => {
      const a = phase * 0.47 + 1.53 * j,
        r = 0.404 + 0.123 * sin(3 * a + j)
      m.position.set(cos(a) * r, 0.107, sin(a) * r)
      m.material.opacity = 0.65 + 0.35 * cos(phase + j)
    })
  }
}
export function bouquet(g) {
  return [-PI / 2, PI / 6, (PI * 5) / 6].map((a) => ({ x: g.x + cos(a) * 0.84, y: g.y + sin(a) * 0.84 }))
}
function bud(root) {
  const group = new T.Group()
  root.add(group)
  const flower = lotus(group)
  flower.scale.setScalar(0.77)
  flower.position.set(0, 0.081, 0.16)
  flower.open(0)
  const companions = [lotus(group, 1), lotus(group, 2)]
  const blooms = [flower, ...companions]
  shade(group, 1.6, 1.46, 0, 0.03, -0.23)
  glow(group, 0xff5397, 0.49, 2.16, 2.16, 0, 0.15, 0)
  const outline = arc(group, 0.94, rose, 0.47)
  const bar = arc(group, 0.941, 0xffd2dc, 0.99)
  const tip = blob(group, glint, rose, 1, 0.22, 0.26, 0, 0.13, 0, 5, true)
  const flash = glow(group, 0xff6c98, 0.81, 0.73, 0.73, 0, 0.11, 0)
  return (g, t) => {
    group.visible = !!g
    if (!g) return
    group.position.set(g.x, 0.06, g.y)
    group.scale.setScalar(ease((t - g.born) * 1.3))
    const places = g.crown ? bouquet({ x: 0, y: 0 }) : [{ x: 0, y: 0 }]
    blooms.forEach((b, i) => {
      b.visible = !!places[i]
      if (!b.visible) return
      b.position.set(places[i].x, 0.081, places[i].y + 0.16)
      b.open(0.15 + g.arc * 0.59)
      b.rotation.y = t * 0.54
    })
    const scale = g.crown ? 1.91 : 1
    outline.scale.setScalar(scale)
    bar.scale.setScalar(scale)
    const a = g.arc ? g.arc * TAU : t * 1.64
    tip.position.x = flash.position.x = 0.94 * scale * cos(a)
    tip.position.z = flash.position.z = 0.94 * scale * sin(a)
    outline.material.opacity = 0.38 + 0.13 * sin(t * 3)
    bar.geometry.setDrawRange(0, Math.ceil(g.arc * 121))
  }
}

function wake(root) {
  const points = Array.from({ length: 121 }, () => new T.Vector3())
  const thread = line(root, points, cool, 0.74)
  thread.frustumCulled = false
  const mat = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.21,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    depthWrite: false,
  })
  const geo = grid(120, 2, (u, v) => [
    0,
    0,
    0,
    color(cool)
      .lerp(color(warm), u ** 4)
      .multiplyScalar(v === 0.5 ? 1 : 0),
  ])
  const ribbon = mesh(root, geo, mat)
  ribbon.frustumCulled = false
  ribbon.renderOrder = 2
  return (game) => {
    const show = game.chapter > 0
    ribbon.visible = thread.visible = show
    if (!show) return
    const positions = geo.attributes.position
    const trail = thread.geometry.attributes.position
    const path = game.path
    for (let i = 0; i <= 120; i++) {
      const p = path[i * 2],
        a = path[Math.max(i * 2 - 3, 0)],
        b = path[Math.min(i * 2 + 3, path.length - 1)]
      const angle = distance(a, b) > 0.001 ? Math.atan2(b.y - a.y, b.x - a.x) : p.a
      trail.setXYZ(i, p.x, 0.061, p.y)
      for (let j = -1; j <= 1; j++) {
        positions.setXYZ(i * 3 + j + 1, p.x - 0.176 * j * sin(angle), 0.053, p.y + 0.176 * j * cos(angle))
      }
    }
    trail.needsUpdate = positions.needsUpdate = true
    mat.opacity = game.echoMix * 0.29
  }
}

// A single draw call holds surface glints, pollen, trailing light and bursts.
function pollen(root) {
  const geom = new T.BufferGeometry()
  const data = new T.Float32BufferAttribute(new Float32Array(1300 * 3), 3)
  const rgba = new T.Float32BufferAttribute(new Float32Array(1300 * 4), 4)
  geom.setAttribute('position', data)
  geom.setAttribute('tint', rgba)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { scale: { value: 1 } },
    vertexShader: `
      uniform float scale;
      attribute vec4 tint;
      varying vec3 rgb;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=max(1.,scale*tint.a);
        rgb=tint.rgb;
      }`,
    fragmentShader: `
      varying vec3 rgb;
      void main(){
        vec2 d=abs(gl_PointCoord*2.-1.);
        float r=length(d);
        float m=exp(-r*4.)+.69*(1.-smoothstep(.0,.24,r));
        m+=.22*exp(-min(d.x,d.y)*20.)*(1.-r);
        gl_FragColor=vec4(rgb*max(m,0.),1.);
      }`,
  })
  const cloud = new T.Points(geom, material)
  root.add(cloud)
  cloud.renderOrder = 7
  cloud.frustumCulled = false
  let cursor = 0
  return {
    dot(x, y, r, c, intensity, h = 0.46) {
      if (cursor >= data.count) return
      data.setXYZ(cursor, x, h, y)
      rgba.setXYZW(cursor, c.r * intensity, c.g * intensity, c.b * intensity, r)
      cursor++
    },
    flush(scale) {
      geom.setDrawRange(0, cursor)
      data.needsUpdate = rgba.needsUpdate = true
      material.uniforms.scale.value = scale
      cursor = 0
    },
  }
}
function petals(root, rng) {
  const geo = grid(8, 5, (u, v) => {
    const x = u * 2 - 1,
      z = 0.54 * sin(u * PI) ** 0.71 * (v * 2 - 1)
    return [x, x * x * 0.31 + z * z * 0.47, z, color(0xe54972).lerp(color(0xffdad0), u)]
  })
  const mat = new T.MeshPhongMaterial({ vertexColors: true, side: T.DoubleSide, emissive: 0x421524 })
  const seeds = Array.from({ length: 20 }, (_, i) => {
    const m = mesh(root, geo, mat),
      a = rng() * TAU
    const r = 0.066 + 0.09 * rng()
    m.scale.setScalar(r)
    const sh = shade(root, r * 3, r * 2, 0, 0, -0.14, 0.66)
    const x = (i % 2 ? 1 : -1) * (0.16 + 0.33 * rng())
    const y = (i % 2 ? -1 : 1) * (-0.19 + 0.67 * rng())
    return { m, sh, x, y, a }
  })
  return (v, t) => {
    for (const { m, sh, x, y, a } of seeds) {
      m.position.set(
        x * v.w + 0.22 * sin(a + t * 0.27),
        0.07 + 0.019 * sin(a + t * 1.5),
        y * v.h + 0.32 * cos(t * 0.149 + a * 3)
      )
      m.rotation.y = a + t * 0.076
      m.rotation.x = 0.31 * sin(t * 0.83 + a)
      sh.position.set(m.position.x + 0.026, -0.14, m.position.z - 0.027)
    }
  }
}

export function effects(root) {
  const rng = random(980),
    motes = pollen(root),
    drift = petals(root, rng),
    trail = wake(root)
  const markers = Array.from({ length: 7 }, () => beacon(root, false)),
    blue = beacon(root, true)
  const flowers = Array.from({ length: 3 }, () => bud(root))
  const spark = color(0xffd370),
    foam = color(0xa9e6d9),
    azure = color(cool)
  const dust = Array.from({ length: 237 }, (_, i) => ({
    x: rng() - 0.5,
    y: rng() - 0.5,
    a: rng() * TAU,
    h: rng(),
    size: rng() ** 3,
    bright: i % 5 === 0,
  }))
  const bursts = [],
    plants = []
  function burst(g, t, n = 44) {
    const tint = color(colors[g.kind] || rose)
    for (let j = 0; j < n; j++) {
      const a = rng() * TAU,
        v = 0.18 + rng() * 1.22
      bursts.push({
        x: g.x,
        y: g.y,
        vx: cos(a) * v,
        vy: sin(a) * v,
        t,
        r: 0.067 + rng() * 0.196,
        c: tint,
        duration: 0.55 + 0.93 * rng(),
      })
    }
  }
  function plant(g, t) {
    const item = plants.find((p) => !p.group.visible) || (plants.length >= 10 ? plants[0] : null)
    if (item) plants.splice(plants.indexOf(item), 1)
    const f = item || { group: new T.Group() }
    if (!item) {
      root.add(f.group)
      f.flower = lotus(f.group, plants.length % 3)
      shade(f.group, 2.64, 2.64, 0.07, 0, -0.12, 0.91)
    }
    f.group.visible = true
    f.group.position.set(g.x, 0.16, g.y + 0.09)
    f.t = t
    f.end = t + (g.kind ? 4.2 : 22)
    plants.push(f)
  }
  function clear() {
    bursts.length = 0
    for (const p of plants) p.group.visible = false
  }
  function draw(game, player, pixelRatio) {
    const t = game.clock,
      v = game.view
    const goals = game.active
    const lights = goals.filter((g) => g.kind === 'gold')
    const buds = goals.filter((g) => g.kind === 'bud')
    for (const g of goals) g.born ??= t
    markers.forEach((m, i) => m(lights[i], t, i))
    blue(
      goals.find((g) => g.kind === 'blue'),
      t,
      0
    )
    flowers.forEach((f, i) => f(buds[i], t))
    for (const p of plants) {
      if (!p.group.visible) continue
      const age = t - p.t
      if (t >= p.end) p.group.visible = false
      p.group.scale.setScalar(0.79 * ease(age * 2 + 0.35) * ease(p.end - t))
      p.flower.open(ease(age * 1.48))
      p.flower.rotation.y = t * 0.19
    }
    trail(game)
    drift(v, t)
    for (const p of dust) {
      const flicker = 0.5 + 0.5 * sin(t * (0.61 + p.h) + p.a)
      const k = p.bright ? 1 : 0.53
      motes.dot(
        p.x * v.w + 0.124 * cos(t * 0.31 + p.a),
        p.y * v.h + 0.121 * sin(p.a + t * 0.32),
        0.05 + 0.22 * p.size,
        p.bright ? spark : foam,
        k * (0.14 + 0.9 * flicker ** 3),
        0.09 + p.h * 0.24
      )
    }
    for (const g of goals) {
      const c = g.kind === 'blue' ? azure : spark
      if (g.kind === 'bud') continue
      for (let i = 0; i < 14; i++) {
        const a = i * 3.8 + t * 0.43 + g.x,
          r = 0.554 + 0.274 * sin(g.y + a * 4 + t * 0.87)
        motes.dot(
          g.x + cos(a) * r,
          g.y + sin(a) * r,
          0.078 + 0.059 * cos(a * 5),
          c,
          0.56 + 0.47 * cos(t * 2 + i),
          0.07
        )
      }
    }
    for (let i = 0; i < 38; i++) {
      const b = player.spine[92 - i * 2]
      const a = t * 1.7 + i * 7.1
      motes.dot(
        b.x + 0.32 * sin(a),
        b.y + 0.5 * cos(a * 1.2),
        0.069 + 0.067 * cos(i),
        spark,
        0.37 + 0.28 * cos(i * 1.35 + t * 3),
        0.04
      )
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i],
        u = (t - b.t) / b.duration
      if (u >= 1) {
        bursts.splice(i, 1)
        continue
      }
      const k = ease(u)
      motes.dot(
        b.x + k * b.vx,
        b.y + k * b.vy + 0.24 * u,
        b.r * (1 - u * 0.51),
        b.c,
        1.8 * (1 - u),
        0.44 + sin(u * PI) * 0.55
      )
    }
    motes.flush(v.unit * pixelRatio)
  }
  return { draw, burst, plant, clear }
}
