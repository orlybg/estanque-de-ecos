import * as T from 'three'
import { TAU, clamp } from './game.js'
import { grid, sphere, mesh, color, shade, glow, texture, line } from './art.js'
const { sin, cos, PI, abs } = Math
const length = 2.06
function brocade(echo) {
  const red = echo ? '#168cc1' : '#ed390c',
    orange = echo ? '#38c7ec' : '#ff8117'
  return texture(1024, (c) => {
    c.translate(-1, -1)
    c.scale(2, 2)
    c.fillStyle = echo ? '#b5ffff' : '#fff0d7'
    c.fillRect(0, 0, 1, 1)
    function spot(x, y, a, b, t) {
      const g = c.createRadialGradient(x, y, 0, x, y, Math.max(a, b))
      g.addColorStop(0, red)
      g.addColorStop(0.7, red)
      g.addColorStop(1, orange)
      c.fillStyle = g
      c.beginPath()
      for (let i = 0; i < 80; i++) {
        const r = (TAU * i) / 80
        const k = 1 + 0.09 * sin(r * 3 + t) + 0.055 * sin(r * 6 + t * 3) + 0.025 * sin(r * 11)
        c.lineTo(x + a * k * cos(r), y + b * k * sin(r))
      }
      c.closePath()
      c.fill()
    }
    spot(0.168, 0.507, 0.109, 0.099, 4)
    spot(0.356, 0.37, 0.108, 0.155, 5)
    spot(0.452, 0.423, 0.119, 0.125, 0)
    spot(0.51, 0.538, 0.083, 0.107, 1)
    spot(0.625, 0.634, 0.093, 0.105, 8)
    spot(0.751, 0.468, 0.086, 0.147, 4)
    spot(0.815, 0.385, 0.072, 0.109, 4)
    spot(0.926, 0.605, 0.04, 0.08, 0)
    spot(0.318, 0.639, 0.03, 0.039, 3)
    for (let i = 0; i < 20; i++)
      for (let j = 0; j <= 18; j++) {
        const x = 0.302 + i * 0.034,
          y = 0.197 + j * 0.034 + (i % 2) * 0.017
        c.beginPath()
        c.ellipse(x, y, 0.026, 0.018, 0, -1.21, 1.21)
        c.lineWidth = 0.002
        c.strokeStyle = 'rgba(255,232,148,.48)'
        c.stroke()
        c.lineWidth = 0.0018
        c.strokeStyle = 'rgba(164,73,21,.17)'
        c.stroke()
      }
  })
}
function bodyRadius(t) {
  return (
    0.385 *
      Math.sqrt(Math.max(0, 1 - Math.pow(1 - t, 10))) *
      (1 - 0.94 * Math.pow(t, 1.48)) *
      (1 - 0.14 * Math.exp(-((t - 0.12) ** 2) / 0.003)) +
    0.04 * t ** 16
  )
}
const body = grid(70, 44, (t, v) => {
  const a = (v - 0.5) * TAU,
    r = bodyRadius(t)
  return [t * length, cos(a) * r * 0.85 - 0.033 * t, sin(a) * r]
})
const pearl = new T.MeshPhongMaterial({ color: 0xffd27b, side: T.DoubleSide })
const ink = new T.MeshBasicMaterial({ color: 0x162024 })
const fleck = new T.MeshBasicMaterial({ color: 0xffffed })

export function koi(root, echo = false) {
  const fish = new T.Group()
  root.add(fish)
  const parts = [],
    eyes = [],
    shadows = [],
    size = echo ? 0.86 : 1.085
  const ivory = color(echo ? 0xcdffff : 0xfff6d9)
  const gold = color(echo ? 0x5aeaff : 0xffa427)
  const flame = color(echo ? 0x229cd5 : 0xf35304)
  const lengthScale = echo ? 0.87 : 1
  const skin = new T.MeshPhongMaterial({
    map: brocade(echo),
    side: T.DoubleSide,
    specular: 0x513e28,
    shininess: 28,
    emissive: echo ? 0x105976 : 0x290b02,
    transparent: echo,
    opacity: echo ? 0.87 : 1,
  })
  const silk = new T.MeshPhongMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    specular: 0x483025,
    shininess: 23,
    transparent: true,
    opacity: echo ? 0.69 : 0.9,
    depthWrite: false,
  })
  const filament = new T.LineBasicMaterial({
    color: echo ? 0xc1ffff : 0xffebad,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  })
  const spine = Array.from({ length: 100 }, () => ({ x: 0, y: 0, a: 0 }))
  const rotations = new Float32Array(spine.length)
  function skinObject(obj) {
    const geo = obj.geometry
    const position = geo.attributes.position
    const base = position.array.slice()
    const indices = Array.from({ length: position.count }, (_, i) => Math.round(base[3 * i] * 24))
    obj.frustumCulled = false
    position.setUsage(T.DynamicDrawUsage)
    parts.push({ obj, position, base, indices })
    return obj
  }
  function add(geo, material = silk) {
    const m = mesh(fish, geo, material)
    if (material === silk) m.renderOrder = 2
    return skinObject(m)
  }
  function strand(fn, n = 24) {
    const geo = new T.BufferGeometry().setFromPoints(
      Array.from({ length: n + 1 }, (_, i) => new T.Vector3(...fn(i / n)))
    )
    const obj = new T.Line(geo, filament)
    obj.renderOrder = 3
    fish.add(obj)
    skinObject(obj)
  }
  add(body.clone(), skin)
  for (const s of [-1, 1]) {
    // A broad fin fans out from the gill. Its free edge folds with the spine.
    for (const [base, l, w] of [
      [0.53, 0.98, 0.64],
      [1.24, 0.52, 0.35],
    ]) {
      function fin(u, v) {
        const r = (base < 1 ? 0.192 : 0.082) + w * (1.09 - 0.92 * v ** 1.39) * (1 - (1 - u) ** 1.95)
        const x = base + l * (0.166 * v + u * (0.63 + 0.31 * sin(v * 3.44) + 0.15 * v))
        const y = -0.008 - 0.132 * u + 0.085 * sin(u * PI) + 0.042 * sin(PI * v) + 0.018 * sin(29 * v) * u
        return [x, y, s * r]
      }
      add(
        grid(17, 31, (u, v) => {
          const c = gold
            .clone()
            .lerp(ivory, Math.min(1, 0.12 + 0.94 * u ** 2 + 0.17 * sin(54 * v) * u))
            .lerp(flame, 0.48 * (1 - u))
          return [...fin(u, v), c]
        })
      )
      for (let j = 0; j < 9; j++) strand((u) => fin(u, j / 9))
    }
    // The two lobes of the veil tail are separate curved surfaces.
    function tail(u, v) {
      const len = 1.06 + 0.66 * cos(v * 2.77) + 0.051 * sin(v * 5 * PI)
      const x = 1.93 + len * u
      const z =
        0.012 + (0.054 + 0.463 * sin(PI * u * 0.856)) * (1 - v) + 0.17 * u * u + 0.035 * sin(u * TAU) * u
      return [
        x,
        -0.039 +
          0.137 * sin(u * PI) * sin(6 * v + 0.33) +
          0.12 * u * u * (s + 0.37) +
          0.03 * sin(v * 52) * u,
        s * z,
      ]
    }
    add(
      grid(33, 33, (u, v) => {
        const c = flame
          .clone()
          .lerp(gold, Math.min(1, u * 1.43 + 0.2 * sin(49 * v) * u))
          .lerp(ivory, u ** 1.35 * 0.89)
        return [...tail(u, v), c]
      })
    )
    for (let j = 0; j < 10; j++) strand((u) => tail(u, j / 10))
    strand((u) => [1.96 + 1.99 * u, 0.07 * sin(u * 6), s * (0.045 + 0.43 * sin(u * 2.76) + 0.265 * u)], 43)
    const eye = new T.Group()
    eyes.push({ s, eye })
    fish.add(eye)
    mesh(eye, sphere, pearl).scale.setScalar(0.069)
    mesh(eye, sphere, ink, 0, 0.026, 0.019 * s).scale.setScalar(0.058)
    mesh(eye, sphere, fleck, 0.017, 0.073, 0.033 * s).scale.setScalar(0.016)
    strand((u) => [0.047 + 0.36 * u * u, 0.023 - 0.1 * u, s * (0.09 + 0.32 * u + 0.053 * sin(3.4 * u))])
    strand((u) => [0.085 + 0.19 * u * u, 0.008 - 0.12 * u, s * (0.11 + 0.37 * u)])
  }
  add(
    grid(29, 6, (u, v) => {
      const x = 0.68 + 1.03 * u + 0.18 * v * sin(u * PI)
      return [
        x,
        bodyRadius(x / length) * 0.76 + v * 0.152 * sin(u * PI),
        0.012 + v * 0.101 * sin(u * 4),
        gold.clone().lerp(ivory, v * 0.93),
      ]
    })
  )
  const halo = glow(fish, echo ? 0x57d8ff : 0xff9228, 0.16, 2.7, 2.7, 0, -0.24, 0, 0)
  for (let i = 0; i < 5; i++) shadows.push(shade(fish, 1.8 - 0.181 * i, 1.42 - 0.128 * i, 0, 0, -0.41, 0.63))
  let init = false,
    wag = 0,
    energy = 0
  function draw(p, t, dt, moving, mix = 1) {
    fish.visible = mix > 0.01
    if (!fish.visible) {
      init = false
      return
    }
    const k = size * mix,
      dl = (lengthScale * k) / 24
    energy += (Number(moving) - energy) * (1 - Math.exp(-4 * dt))
    wag += dt * (2.17 + energy * 5)
    const heading = p.a + 0.079 * sin(t * 1.52)
    spine[0].x = p.x
    spine[0].y = p.y + 0.037 * sin(t * 2)
    spine[0].a = heading
    for (let i = 1; i < spine.length; i++) {
      const u = i / 24,
        prev = spine[i - 1],
        b = spine[i]
      if (!init) rotations[i] = heading
      const delta = heading - rotations[i]
      rotations[i] += Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp((-dt * 5.8) / (0.18 + u)))
      const a =
        rotations[i] +
        Math.min(u * 0.51, 1) * (0.535 * sin(wag - u * 1.78) + 0.37 * cos(u * 1.83 - t * 0.31) + 0.16)
      const diff = clamp(Math.atan2(sin(a - prev.a), cos(a - prev.a)), -0.056, 0.056)
      b.a = prev.a + diff
      b.x = prev.x - dl * cos(b.a)
      b.y = prev.y - dl * sin(b.a)
    }
    init = true
    const level = 0.129 + 0.022 * sin(t * 2.1)
    fish.position.y = level
    for (const { obj, position, indices, base } of parts) {
      for (let i = 0; i < indices.length; i++) {
        const b = spine[indices[i]],
          w = k * base[3 * i + 2],
          dx = k * lengthScale * (base[3 * i] - indices[i] / 24)
        const h = k * base[3 * i + 1]
        position.setXYZ(
          i,
          b.x - sin(b.a) * w - cos(b.a) * dx,
          h + (abs(w) > 0.36 ? 0.056 * sin(wag + base[3 * i] * 1.1) : 0),
          b.y + cos(b.a) * w - sin(b.a) * dx
        )
      }
      position.needsUpdate = true
      if (obj.isMesh) obj.geometry.computeVertexNormals()
    }
    for (const { s, eye } of eyes) {
      const b = spine[6]
      eye.position.set(b.x - sin(b.a) * 0.248 * s * k, 0.079 * k, b.y + cos(b.a) * 0.248 * s * k)
      eye.rotation.y = -b.a
      eye.scale.setScalar(k)
    }
    shadows.forEach((o, i) => {
      const b = spine[9 + i * 10]
      o.position.set(b.x + 0.07, -0.545, b.y - 0.016)
      o.material.opacity = mix * 0.72
    })
    halo.position.set(spine[18].x, -0.34, spine[18].y)
    halo.material.opacity = (echo ? 0.35 : 0.155) * mix
  }
  return { draw, spine, fish }
}
