import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { color, random, grid, mesh, shade, glow, sphere, arc } from './art.js'
import { TAU } from './game.js'
const { sin, cos, pow, PI } = Math
const satin = new T.MeshPhongMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  specular: 0x151d1b,
  shininess: 17,
})
const porcelain = new T.MeshPhongMaterial({
  vertexColors: true,
  side: T.DoubleSide,
  emissive: 0x501320,
  specular: 0x532d29,
  shininess: 11,
})
const pollen = new T.MeshPhongMaterial({ color: 0xffbf46, emissive: 0x9d4510 })
function merge(parts) {
  const result = mergeGeometries(parts)
  parts.forEach((g) => g.dispose())
  return result
}
function pad(seed, base) {
  const rng = random(seed)
  const center = color(0x71a452),
    edge = color(0xc9da76)
  const phase = rng() * TAU,
    gap = 0.1 + rng() * 0.22
  return grid(16, 144, (u, v) => {
    const a = gap + (TAU - 2 * gap) * v
    const ridge = Math.pow(Math.abs(cos(v * PI * 12)), 17)
    const r =
      0.018 +
      u *
        (0.96 -
          0.119 * cos(a) +
          0.043 * sin(5 * a + phase) +
          0.023 * sin(9 * a - phase) +
          0.009 * cos(28 * a))
    const y =
      0.07 +
      u * 0.045 +
      0.035 * pow(u, 6) +
      (0.032 * sin(3 * a + phase) + 0.014 * sin(7 * a) + 0.011 * ridge) * u -
      0.036 * (1 - u) ** 3
    const c = base.clone().multiplyScalar(0.49 + 0.44 * u + 0.29 * cos(a + phase) + 0.15 * rng())
    c.lerp(center, (1 - u) ** 3 * 0.73 + 0.085 * ridge * (1 - u * 0.7))
    if (u === 1 || v === 1 || !v) c.lerp(edge, 0.19)
    return [r * cos(a), y, r * sin(a), c]
  })
}
function petal(a, length, width, height, turn, deep) {
  const shade = color(deep ? 0xab1648 : 0xdb416c),
    middle = color(deep ? 0xff4785 : 0xff85aa)
  const tip = color(deep ? 0xffa5be : 0xffe8e0)
  return grid(10, 8, (u, v) => {
    const t = v * 2 - 1
    const r = 0.058 + length * (1 - (1 - u) ** 1.25)
    const w = t * width * Math.max(0, sin(PI * u)) ** 0.8 * (1.09 - 0.23 * u)
    const y =
      (0.06 + u ** 1.68 * 0.94) * height +
      0.23 * width * t * t * sin(PI * u) +
      0.03 * sin(u * PI) -
      0.043 * u ** 8
    const c = shade
      .clone()
      .lerp(middle, Math.min(1, 1.9 * u))
      .lerp(tip, pow(u, 1.4) * 0.95)
    c.multiplyScalar(1 - 0.22 * t * t + 0.08 * cos(19 * t))
    return [r * cos(a) - w * sin(a), y + turn * w, r * sin(a) + w * cos(a), c]
  })
}
function lotusLayer(count, l, w, h, offset, deep, rng) {
  const parts = []
  for (let i = 0; i < count; i++) {
    parts.push(
      petal(
        (TAU * i) / count + offset,
        l * (0.94 + 0.12 * rng()),
        w,
        h * (0.83 + 0.28 * rng()),
        rng() * 0.58 - 0.22,
        deep
      )
    )
  }
  return merge(parts)
}
const shapes = []
export function lotus(parent, variant = 0) {
  if (!shapes[variant]) {
    const rng = random(233 + variant)
    shapes[variant] = [
      lotusLayer(11, 1, 0.26, 0.28, 0.02, true, rng),
      lotusLayer(9, 0.83, 0.275, 0.45, 0.29, false, rng),
      lotusLayer(8, 0.58, 0.24, 0.69, 0.61, false, rng),
      lotusLayer(6, 0.37, 0.184, 0.71, 0.13, false, rng),
    ]
  }
  const group = new T.Group()
  parent.add(group)
  const petals = shapes[variant].map((g) => mesh(group, g, porcelain))
  mesh(group, sphere, pollen, 0, 0.32, 0).scale.set(0.198, 0.14, 0.198)
  for (let i = 0; i < 13; i++) {
    const a = (i * TAU) / 13
    mesh(group, sphere, pollen, 0.176 * cos(a), 0.42 + 0.039 * sin(a * 5), 0.176 * sin(a)).scale.set(
      0.026,
      0.082,
      0.026
    )
  }
  glow(group, 0xffae3c, 0.24, 0.9, 0.9, 0, 0.56, 0)
  group.open = (f) => {
    petals.forEach((m, i) => {
      const r = 0.21 + 0.79 * f
      m.scale.set(r, 0.95 + (1 - f) * (2.5 - i * 0.69), r)
    })
  }
  return group
}
function reeds(rng, angle, n) {
  const blades = []
  for (let i = 0; i < n; i++) {
    const a = angle + (rng() - 0.5) * 1.67
    const l = 0.63 + rng() * 1.17,
      w = 0.05 + rng() * 0.105
    const x = (rng() - 0.5) * 0.97,
      z = (rng() - 0.5) * 0.97
    const base = color(0x0c4038),
      tip = color([0x86ac54, 0x458960, 0x74a74a, 0xaec459][i % 4])
    blades.push(
      grid(8, 2, (u, v) => {
        const r = l * u,
          side = w * (2 * v - 1) * sin(PI * (0.065 + u * 0.935)) ** 0.7
        return [
          x + cos(a) * r - side * sin(a),
          0.1 + u * l * 0.47 + 0.27 * sin(PI * u) + (!side ? 0.042 : 0),
          z + sin(a) * r + side * cos(a),
          base
            .clone()
            .lerp(tip, u)
            .multiplyScalar(v === 0 ? 0.41 : 0.93),
        ]
      })
    )
  }
  return merge(blades)
}

export function garden(root) {
  const rng = random(3457),
    entries = [],
    lilies = []
  function place(x, y, dx, dz) {
    const g = new T.Group()
    entries.push({ x, y, dx, dz, g, phase: rng() * TAU })
    root.add(g)
    return g
  }
  const pads = [0x165444, 0x21845b, 0x125b50, 0x427948, 0x1b675d, 0x1d6a4a, 0x145647, 0x387758].map(
    (hex, i) => pad(i + 6, color(hex))
  )
  // Tufts are anchored to the edges, keeping the open water playable
  // on both sides of an orientation change.
  function tuft(x, y, layout) {
    for (const [dx, dz, r, flower = 0] of layout) {
      const g = place(x, y, dx, dz)
      const idx = Math.floor(rng() * pads.length)
      const leaf = mesh(g, pads[idx], satin)
      leaf.rotation.y = rng() * TAU
      leaf.rotation.z = (rng() - 0.5) * 0.095
      leaf.scale.set(r, Math.min(r, 1), r * (0.92 + 0.17 * rng()))
      shade(g, 3.55 * r, 3.15 * r, 0.085 * r, 0.03 * r, -0.21, 0.93)
      if (r > 0.48) {
        const rim = arc(g, r * 1.12, 0xa1dbb8, 0.29, 0.16, 1.7)
        rim.position.set(0.07, -0.06, 0)
        rim.rotation.y = leaf.rotation.y
      }
      if (flower) {
        const f = lotus(g, lilies.length % 3)
        f.position.set(0.05, 0.149, 0.015)
        f.scale.setScalar(flower)
        lilies.push(f)
        shade(g, flower * 2.52, flower * 2.13, 0.04, 0.065, 0.157, 0.89)
      }
    }
  }
  tuft(-0.5, 0.5, [
    [-0.04, -0.18, 1.39],
    [1.83, -0.06, 1],
    [0.09, -2.38, 1.12],
    [1.57, -1.82, 0.91, 0.83],
    [2.71, -0.85, 0.53],
    [3.53, -0.46, 0.31],
    [0.36, -3.74, 0.56],
    [0.91, -3.21, 0.32],
    [2.23, -1.27, 0.27],
    [2.28, -2.03, 0.31],
    [0.21, -1.28, 0.49, 0.38],
    [4.15, -0.1, 0.59],
    [0.41, -5.09, 0.27],
  ])
  tuft(0.5, -0.5, [
    [-0.09, 0.55, 1.26],
    [-1.89, -0.08, 1.14],
    [-0.2, 2.42, 0.99],
    [-1.88, 2.02, 0.92, 0.8],
    [-2.93, 0.51, 0.48],
    [-3.78, 0.42, 0.37],
    [-4.32, 0.05, 0.29],
    [-0.45, 3.69, 0.46],
    [-0.94, 3.04, 0.36],
    [-2.77, 1.58, 0.33],
    [-1.3, 2.53, 0.25],
    [-0.94, 1.06, 0.54],
    [-0.24, 4.63, 0.23],
  ])
  tuft(-0.5, -0.5, [
    [-0.31, 1.83, 1.07],
    [0.31, 3.29, 0.58],
    [0.99, 2.86, 0.37],
    [-0.13, 4.28, 0.45],
    [0.61, 4, 0.18],
    [2.26, 0.03, 0.72],
    [3.55, 0.06, 0.47],
  ])
  tuft(0.5, 0.5, [
    [-0.12, -0.22, 1.16],
    [-1.61, -0.05, 0.7],
    [-0.25, -1.91, 0.94],
    [-1.62, -1.1, 0.51],
    [-2.31, -0.33, 0.34],
    [-0.56, -3.05, 0.45],
    [-0.16, -3.84, 0.26],
    [-1.33, -2.52, 0.22],
  ])
  for (const [x, y, a] of [
    [-0.5, -0.5, 0.74],
    [0.5, 0.5, 3.77],
    [-0.5, 0.5, -0.36],
    [0.5, -0.5, 2.63],
  ]) {
    const g = place(x, y, 0, 0)
    mesh(g, reeds(rng, a, 23), satin, 0, 0.18, 0)
  }
  // A second, defocused canopy just below the surface.
  for (let i = 0; i < 30; i++) {
    const g = place(i % 2 ? -0.5 : 0.5, rng() - 0.5, (i % 2 ? 1 : -1) * rng() * 2.5, 0)
    const r = 0.27 + rng() * 0.95
    const mat = new T.MeshBasicMaterial({
      color: 0x042328,
      transparent: true,
      opacity: 0.26,
      side: T.DoubleSide,
      depthWrite: false,
    })
    const p = mesh(g, pads[i % 8], mat, 0, -0.62, 0)
    p.scale.setScalar(r)
    p.rotation.y = rng() * TAU
    p.renderOrder = -6
  }
  entries.forEach(({ g }) =>
    g.traverse((m) => {
      if (m.isMesh && !m.material.transparent) {
        m.castShadow = true
        m.receiveShadow = m.material === satin
      }
    })
  )
  return {
    resize(view) {
      const k = Math.min(1, view.w / 14)
      const inset = Math.max(0, Math.min(1.65, (view.h - view.w) * 0.145))
      entries.forEach(({ x, y, dx, dz, g }) => {
        g.position.set(
          x * view.w + dx * k,
          0,
          y * view.h + dz * k - Math.sign(y) * inset * (x * y < 0 ? 1 : 0.34)
        )
        g.scale.setScalar(k)
      })
    },
    update(t) {
      entries.forEach(({ g, phase }) => {
        g.position.y = sin(t * 0.87 + phase) * 0.024 + 0.05 * sin(phase)
        g.rotation.y = sin(t * 0.39 + phase) * 0.046
      })
      lilies.forEach((f, i) => (f.rotation.y = sin(t * 0.44 + i) * 0.12))
    },
  }
}
