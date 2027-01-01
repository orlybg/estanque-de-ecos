# Cómo construir un estanque que recuerda

[Probar el juego](https://orlybg.github.io/estanque-de-ecos/) · [Volver al proyecto](../README.md)

Prueba este gesto antes de leer el código. Dibuja una «S» con el koi y detente. Cuando aparezca el eco, observa dónde gira. ¿Qué información necesitas guardar para que un segundo personaje copie una curva, incluidas las pausas?

## Dos puntos

Empieza con dos puntos de colores. Guarda este ejemplo en un archivo llamado `eco.html` y ábrelo en tu navegador. Puedes hacerlo sin instalar nada. Desliza el dedo o mueve el ratón dentro del rectángulo.

```html
<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mi primer eco</title>
<canvas width="640" height="360" style="max-width:100%;touch-action:none;background:#06373d"></canvas>
<script>
  const lienzo = document.querySelector('canvas')
  const pincel = lienzo.getContext('2d')
  const pez = { x: 320, y: 180 }
  const historia = []
  const retraso = 1500

  function mover(evento) {
    const caja = lienzo.getBoundingClientRect()
    pez.x = (evento.clientX - caja.left) * lienzo.width / caja.width
    pez.y = (evento.clientY - caja.top) * lienzo.height / caja.height
  }
  lienzo.onpointerdown = lienzo.onpointermove = mover

  function punto(p, color, radio) {
    pincel.fillStyle = color
    pincel.beginPath()
    pincel.arc(p.x, p.y, radio, 0, Math.PI * 2)
    pincel.fill()
  }

  function dibujar(ahora) {
    historia.push({ x: pez.x, y: pez.y, tiempo: ahora })
    while (historia.length > 1 && historia[1].tiempo <= ahora - retraso) {
      historia.shift()
    }
    pincel.clearRect(0, 0, lienzo.width, lienzo.height)
    punto(historia[0], '#6aefff', 16)
    punto(pez, '#ffb443', 11)
    requestAnimationFrame(dibujar)
  }
  requestAnimationFrame(dibujar)
</script>
</html>
```

El punto azul dibuja el pasado. Cada fotograma guarda una copia de las coordenadas. Los registros más antiguos salen de la lista hasta que queda al frente la posición de hace 1,5 segundos. Prueba con `retraso = 4000`. Ahora para el ratón a mitad de la curva y mira si el punto azul también se detiene.

**Un error instructivo.** Guarda el mismo objeto `pez` en todas las muestras, por ejemplo con `historia.push(Object.assign(pez, { tiempo: ahora }))`. Los puntos se pegarán porque todas las entradas apuntan al mismo objeto. Recupera la versión anterior antes de seguir.

## De la línea al pez

1. **Controla la velocidad.** En [game.js](../src/game.js) busca `trace` y `tick`. Si el dedo gira más rápido que el pez, los puntos pendientes permiten tomar la curva después de levantar el dedo. La simulación avanza en pasos de 1/60 de segundo. El eco de cuatro segundos necesita 240 intervalos y 241 posiciones contando ambos extremos.
2. **Crea volumen.** En [koi.js](../src/koi.js) busca `bodyRadius`. Imagina que cortas el pez en rodajas. Cada rodaja tiene un radio distinto. La función [grid](../src/art.js) une los bordes de las rodajas vecinas con triángulos. Las manchas se pintan en otro lienzo y se aplican como una textura.
3. **Haz que la cola siga a la cabeza.** En `draw`, cada punto de la columna ajusta su orientación con un pequeño retraso. Busca `energy * 5` y prueba `energy * 2`. Compara la frecuencia del movimiento de la cola en reposo y al nadar.
4. **Haz visible la onda.** En [water.js](../src/water.js) el shader calcula la distancia de cada píxel al centro de la onda y le resta el radio actual. Cerca de cero se dibuja una cresta. Cambia el factor `1.17` que multiplica a `sqrt(a)` por `0.6` para ver una onda más lenta.
5. **Escucha el cambio.** En [sound.js](../src/sound.js) busca `bubble`. El tono sube hasta `f * 1.74`. Cámbialo por `f * 0.8` y recoge una luz. ¿Se sigue pareciendo a una burbuja?

## Una vuelta imperfecta

Para abrir una flor, imagina una aguja que apunta desde el capullo hacia el pez. [winding](../src/game.js) mide cuánto giró esa aguja entre posiciones sucesivas. Si pasas por el centro, la dirección se vuelve ambigua y la cuenta vuelve a empezar. El juego acepta el 84 % de una vuelta, unos 302 grados.

Cambia el umbral `TAU * 0.84` en `tick` por `TAU * 0.95`. Dibuja una vuelta que quede un poco abierta. ¿Cómo cambia la dificultad al jugar con el dedo? En [las pruebas](../test/pond.test.js) hay recorridos en ambos sentidos y un corte por el centro. Añade un recorrido que mida el nuevo límite y ejecuta `npm test`.

## Trabajar con un agente

El encargo original combinaba libertad para inventar con restricciones fáciles de comprobar. Esta es una versión abreviada que puedes adaptar.

> Propón tres juguetes 3D que se jueguen de forma distinta. Elige el que ofrezca más posibilidades con una sola escena y un solo gesto. Diseña dos descubrimientos que cambien lo que puede hacer el jugador. Construye primero toda la interacción con formas simples. Después pule cámara, iluminación y pistas. Prueba con ratón y tacto. Recorre el juego hasta el final y dime qué verificaste y qué quedó sin probar.

Una forma de dirigir la siguiente iteración es pedirle al agente una predicción antes de tocar el código. Por ejemplo, «¿Qué se rompería si el eco pasara de cuatro segundos a dos? Localiza los supuestos y propón una prueba antes de editar».

Comprueba su respuesta. Además de `DELAY` en la simulación, [wake](../src/effects.js) lee 121 puntos de la trayectoria saltando de dos en dos y [la ayuda](../src/ui.js) menciona cuatro segundos. Un cambio de duración afecta al dibujo, a las reglas y a lo que se le explica al jugador. Pide un cambio pequeño, revisa el diff y juega la escena que podría fallar.
