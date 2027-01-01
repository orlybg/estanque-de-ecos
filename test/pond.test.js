import test from 'node:test'
import assert from 'node:assert/strict'
import { Pond, viewport, TAU, STEP, winding, distance } from '../src/game.js'

const circle = (g, t, r = 1.02) => ({ x: g.x + r * Math.cos(t), y: g.y + r * Math.sin(t) })
test('Una vuelta casi completa funciona en ambas direcciones. Un corte no', () => {
  const p = { x: 0, y: 0 }
  for (const sign of [-1, 1]) {
    const path = Array.from({ length: 100 }, (_, i) => circle(p, sign * i * 0.055))
    assert(winding(path, p) > TAU * 0.84)
    assert(winding(path.slice(0, 60), p) < TAU * 0.84)
  }
  assert(winding([{ x: 1, y: 0 }, p, { x: -1, y: 0 }], p) < 0.1)
})
for (const size of [
  [1440, 900],
  [390, 844],
  [900, 390],
]) {
  test('Del primer destello al final en ' + size.join('×'), () => {
    const game = new Pond(viewport(...size))
    const tick = (s) => {
      for (let i = 0; i < Math.ceil(s / STEP); i++) game.tick()
    }
    const go = (p) => {
      game.aim(p.x, p.y)
      tick(distance(game.head, p) / 5.6 + 0.14)
    }
    let guard = 0
    while (!game.free && guard++ < 60) {
      if (game.transition > 0) {
        tick(game.transition + 0.15)
        continue
      }
      tick(0.5)
      const [g, h] = game.active
      if (g.kind === 'gold') go(g)
      else if (g.kind === 'blue') {
        go(g)
        if (h.origin) {
          tick(2.5)
          go({ x: h.origin.x * 0.39, y: h.origin.y * 0.39 })
        } else go(h)
        for (let i = 0; i < 300 && !g.complete; i++) game.tick()
        assert(g.complete)
      } else {
        go(circle(g, 0))
        for (let i = 1; i <= 125 && !g.complete; i++) {
          const p = circle(g, (i / 125) * TAU)
          game.aim(p.x, p.y)
          game.tick()
        }
        assert(g.complete)
      }
    }
    assert(game.free)
    game.reset()
    assert.equal(game.active.length, 3)
    assert.equal(game.chapter, 0)
    assert(!game.free)
  })
}

test('La luz dorada sola no basta y el eco conserva cuatro segundos de recorrido', () => {
  const g = new Pond(viewport(1280, 720))
  g.chapter = 1
  g.spawn()
  const [blue, gold] = g.active
  g.aim(gold.x, gold.y)
  for (let i = 0; i < 360; i++) g.tick()
  assert.equal(g.done, 0)
  assert(distance(g.echo, gold) < 0.001)
  g.aim(blue.x, blue.y)
  for (let i = 0; i < 120; i++) g.tick()
  assert(blue.passed)
  assert(!blue.lit)
  g.aim(gold.x, gold.y)
  for (let i = 0; i < 120; i++) g.tick()
  assert(!g.done)
  for (let i = 0; i < 120; i++) g.tick()
  assert.equal(g.done, 1)
})

test('Un trazo rápido se conserva después de soltar y atraviesa el cambio de orientación', () => {
  const g = new Pond(viewport(390, 844))
  g.chapter = 2
  g.spawn()
  const [goal] = g.active
  g.aim(goal.x + 1.35, goal.y)
  for (let i = 0; i < 60; i++) g.tick()
  for (let i = 1; i <= 64; i++) {
    const p = circle(goal, (i / 64) * TAU, 1.35)
    g.trace(p.x, p.y)
  }
  g.resize(viewport(844, 390))
  for (let i = 0; i < 132; i++) g.tick()
  assert(goal.complete)
})

test('En juego libre una ida y vuelta no planta, pero un lazo sí', () => {
  const g = new Pond(viewport(900, 610))
  const flowers = []
  g.notify = (event, p) => {
    if (event === 'plant') flowers.push(p)
  }
  g.free = true
  const center = { x: 0, y: 0 }
  g.aim(-2, 0)
  g.trace(1.4, 0)
  for (let i = 0; i < 90; i++) g.tick()
  assert.equal(flowers.length, 0)
  for (let i = 1; i <= 80; i++) {
    const p = circle(center, (i / 80) * TAU, 1.4)
    g.trace(p.x, p.y)
  }
  for (let i = 0; i < 130; i++) g.tick()
  assert.equal(flowers.length, 1)
  assert(distance(flowers[0], center) < 0.36)
})
