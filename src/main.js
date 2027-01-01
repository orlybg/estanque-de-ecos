import './styles.css'
import * as T from 'three'
import { Pond, viewport, STEP, distance } from './game.js'
import { tilt, rise } from './art.js'
import { water } from './water.js'
import { garden } from './garden.js'
import { koi } from './koi.js'
import { effects, bouquet } from './effects.js'
import { waterSounds } from './sound.js'
import { controls } from './ui.js'
const canvas = document.querySelector('canvas')
const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
const scene = new T.Scene(),
  camera = new T.OrthographicCamera()
camera.position.set(0, tilt * 22, rise * 22)
camera.lookAt(0, 0, 0)
const root = new T.Group()
root.scale.z = 1 / tilt
scene.add(root)
const sun = new T.DirectionalLight(0xffefd8, 2.57)
sun.position.set(-6, 8, -3)
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFSoftShadowMap
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.normalBias = 0.029
sun.shadow.bias = -0.0004
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 38 })
scene.add(sun, new T.HemisphereLight(0xd5efff, 0xccc2ab, 1.38))
const surface = water(root),
  edges = garden(root),
  player = koi(root),
  twin = koi(root, true)
let view = viewport(innerWidth, innerHeight)
const fx = effects(root),
  sound = waterSounds()
const game = new Pond(view)
const ui = controls(game, sound, reset)
game.notify = (event, g) => {
  const t = game.clock
  if (event === 'lit' || event === 'pass') {
    sound.bubble()
    surface.ripple(g.x, g.y, t, 0.53)
  }
  if (event === 'catch' || event === 'plant') {
    fx.burst(g, t)
    surface.ripple(g.x, g.y, t, 0.94)
    if (g.crown) {
      for (const p of bouquet(g)) fx.plant({ ...p, kind: 'bud' }, t)
    } else if (g.kind === 'bud' || event === 'plant') fx.plant(g, t)
    sound.bubble(g.kind === 'gold' ? 2 : 3)
  }
  if (event === 'reveal') {
    sound.splash(1.6)
    ui.announce(game.chapter === 1 ? 'El agua recuerda tu trazo' : 'Tu estela abre las flores')
  }
  if (event === 'end') {
    sound.splash(2)
    ui.announce('El estanque ha florecido')
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.19
      const p = { x: Math.cos(a) * view.width * 0.317, y: Math.sin(a) * view.height * 0.28 }
      fx.burst(p, t)
      fx.plant(p, t)
    }
  }
}
function reset() {
  game.reset()
  fx.clear()
  surface.clear()
  rippleTime = 0
  echoOffset = 0
  keys.clear()
}
function resize() {
  view = viewport(innerWidth, innerHeight)
  renderer.setPixelRatio(Math.min(2, devicePixelRatio, Math.sqrt(3400000 / (innerWidth * innerHeight))))
  renderer.setSize(innerWidth, innerHeight, false)
  canvas.style.width = innerWidth + 'px'
  canvas.style.height = innerHeight + 'px'
  Object.assign(camera, {
    left: -view.w / 2,
    right: view.w / 2,
    top: view.h / 2,
    bottom: -view.h / 2,
    near: 0.1,
    far: 60,
  })
  camera.updateProjectionMatrix()
  game.resize(view)
  surface.resize(view)
  edges.resize(view)
}
resize()
window.addEventListener('resize', resize)
let active = null
const keys = new Set()
function aim(e) {
  const point = e.type === 'pointermove' ? 'trace' : 'aim'
  game[point]((e.clientX - innerWidth / 2) / view.unit, (e.clientY - innerHeight / 2) / view.unit)
}
canvas.onpointerdown = (e) => {
  if (active !== null || e.button !== 0 || ui.paused) return
  sound.unlock()
  sound.splash()
  active = e.pointerId
  canvas.setPointerCapture(active)
  aim(e)
  surface.ripple(game.target.x, game.target.y, game.clock, 0.74)
}
canvas.onpointermove = (e) => {
  if (e.pointerId === active) aim(e)
}
canvas.onlostpointercapture = (e) => {
  if (e.pointerId === active) active = null
}
window.addEventListener('keydown', (e) => {
  if (!ui.paused && ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault()
    sound.unlock()
    keys.add(e.key)
  }
})
window.addEventListener('keyup', (e) => keys.delete(e.key))
window.addEventListener('blur', () => keys.clear())
function advance() {
  if (keys.size) {
    const x = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'))
    const y = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp'))
    game.aim(game.head.x + x * 0.085, game.head.y + y * 0.085)
  }
  game.tick()
}
let t0 = performance.now(),
  dt = 0,
  rippleTime = 0,
  echoOffset = 0
function draw(t) {
  const frame = Math.max(0, Math.min(0.15, (t - t0) / 1000))
  t0 = t
  requestAnimationFrame(draw)
  if (ui.paused || document.hidden) return
  dt += frame
  while (dt >= STEP) {
    advance()
    dt -= STEP
  }
  const now = game.clock
  if (now > rippleTime) {
    surface.ripple(game.head.x, game.head.y, now, game.moving ? 0.47 : 0.39)
    rippleTime = now + (game.moving ? 0.19 : 1.49)
  }
  surface.update(now, game.chapter)
  edges.update(now)
  player.draw(game.head, now, frame, game.moving)
  const echo = { ...game.echo }
  const overlap = Math.max(0, 1 - distance(game.head, echo) / 1.4)
  echoOffset += (overlap - echoOffset) * (1 - Math.exp(-frame * 4))
  echo.x += 1.25 * echoOffset * Math.sin(echo.a)
  echo.y -= 1.25 * echoOffset * Math.cos(echo.a)
  twin.draw(echo, now, frame, distance(game.echo, game.path[1]) > 0.01, game.echoMix)
  fx.draw(game, player, renderer.getPixelRatio())
  ui.update()
  renderer.render(scene, camera)
}
requestAnimationFrame(draw)
