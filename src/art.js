import * as T from 'three'
import { TAU } from './game.js'

export const tilt = 0.891
export const rise = Math.sqrt(1 - tilt * tilt)
export const color = (hex) => new T.Color(hex)
export const white = color(0xffffff)
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function texture(size, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.translate(size / 2, size / 2)
  ctx.scale(size / 2, size / 2)
  paint(ctx)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}
export const haze = texture(128, (c) => {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  for (const [r, a] of [
    [0, 1],
    [0.15, 0.85],
    [0.35, 0.51],
    [0.6, 0.18],
    [0.85, 0.032],
    [1, 0],
  ])
    g.addColorStop(r, 'rgba(255,255,255,' + a + ')')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
})
export const glint = texture(128, (c) => {
  c.fillStyle = 'white'
  for (let j = 0; j < 4; j++) {
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(1, 0)
    c.quadraticCurveTo(0.06, 0.06, 0, 1)
    c.closePath()
    c.fill()
    c.rotate(Math.PI / 2)
  }
})
export const square = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
export const sphere = new T.SphereGeometry(1, 20, 14)
export function mesh(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, mat)
  parent.add(m)
  m.position.set(x, y, z)
  return m
}
export function blob(parent, map, tint, opacity, width, depth, x, y, z, order = 0, add = false) {
  const mat = new T.MeshBasicMaterial({
    map,
    color: tint,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: add ? T.AdditiveBlending : T.NormalBlending,
  })
  const obj = mesh(parent, square, mat, x, y, z)
  obj.scale.set(width, 1, depth)
  obj.renderOrder = order
  return obj
}
export function glow(parent, tint, opacity, width, depth, x, y, z, order = 3) {
  return blob(parent, haze, tint, opacity, width, depth, x, y, z, order, true)
}
export function shade(parent, diameter, depth, x, z, y = -0.43, opacity = 0.86) {
  return blob(parent, haze, 0x001417, opacity, diameter, depth, x, y, z, -3)
}
export function grid(rows, cols, compute) {
  const pos = [],
    rgb = [],
    uv = [],
    index = []
  for (let i = 0; i <= rows; i++)
    for (let j = 0; j <= cols; j++) {
      const u = i / rows,
        v = j / cols
      const [x, y, z, c] = compute(u, v)
      pos.push(x, y, z)
      if (c) rgb.push(c.r, c.g, c.b)
      uv.push(u, v)
      const k = i * (cols + 1) + j
      if (i && j) index.push(k - cols - 2, k - 1, k, k - cols - 2, k, k - cols - 1)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  if (rgb.length) geo.setAttribute('color', new T.Float32BufferAttribute(rgb, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  return geo
}
export function line(parent, points, tint, opacity, order = 3) {
  const geo = new T.BufferGeometry().setFromPoints(points)
  const obj = new T.Line(
    geo,
    new T.LineBasicMaterial({ color: tint, opacity, transparent: true, depthWrite: false })
  )
  obj.renderOrder = order
  parent.add(obj)
  return obj
}
export function arc(parent, radius, tint, opacity = 1, start = 0, length = TAU) {
  return line(
    parent,
    Array.from({ length: 121 }, (_, i) => {
      const a = start + (i / 120) * length
      return new T.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius)
    }),
    tint,
    opacity
  )
}
