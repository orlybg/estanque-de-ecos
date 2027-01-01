# Estanque de ecos

**[Jugar en el navegador](https://orlybg.github.io/estanque-de-ecos/)** · [Construirlo a mano](docs/aprender.md#dos-puntos) · [Dirigir a un agente](docs/aprender.md#trabajar-con-un-agente)

Arrastra por el agua para guiar al koi hacia las luces. Al principio hay un solo pez. Cuando aparezca el segundo, fíjate en la curva que acaba de recorrer el primero.

Este juguete 3D nació de un ejercicio con Codex. La consigna era inventar una experiencia de tres a cinco minutos con una escena, un gesto y dos descubrimientos. Puedes jugar con ratón, pantalla táctil o las flechas del teclado. El botón **?** pausa la partida y da una pista. Necesitas un navegador con WebGL 2.

## Primer experimento

[Abre la guía](docs/aprender.md) para hacer un prototipo en un solo archivo HTML. Después puedes clonar el juego completo y probar a cambiar una sola cosa. En [koi.js](src/koi.js), dentro de `brocade`, sustituye `#ed390c` por `#6946dd`. Guarda y mira qué partes del pez cambian de color y cuáles conservan el dorado.

## Jugar en tu equipo

Usamos Git, Node.js 24 y npm. Desde una terminal, en la carpeta donde quieras guardar tu copia, ejecuta estos comandos.

```sh
git clone https://github.com/orlybg/estanque-de-ecos.git
cd estanque-de-ecos
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Abre [el estanque local](http://127.0.0.1:5173/). Para detenerlo pulsa Ctrl+C en esa terminal. La próxima vez basta con el último comando dentro del proyecto. Si ya está activo, reutiliza su URL. Si otro proyecto usa el puerto, cambia el número y abre la dirección que muestra Vite.

## Dónde mirar

| Si te preguntas… | Empieza aquí |
| --- | --- |
| ¿Qué pasa al arrastrar? | [main.js](src/main.js) conecta el puntero con la simulación y Three.js. |
| ¿Cómo recuerda el agua? | [game.js](src/game.js) guarda posiciones y reconoce vueltas alrededor de las flores. |
| ¿Cómo se dobla la cola? | [koi.js](src/koi.js) mueve una columna de 100 puntos y [art.js](src/art.js) construye las superficies. |
| ¿De dónde salen los reflejos y las flores? | [water.js](src/water.js) calcula el color del agua, [garden.js](src/garden.js) da forma a los pétalos y [effects.js](src/effects.js) dibuja la estela. |
| ¿Qué hace que suene a agua? | [sound.js](src/sound.js) sintetiza burbujas y salpicaduras con Web Audio. |

## Probar y publicar

```sh
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Las [pruebas](test/pond.test.js) usan el ejecutor de Node. Vite genera la versión estática en `dist/`. Abre la [vista previa](http://127.0.0.1:4173/) y detenla con Ctrl+C.

Cada actualización de `main` en GitHub activa el [flujo de publicación](.github/workflows/pages.yml). Si las pruebas y la compilación pasan, GitHub Pages recibe el contenido de `dist/`. La [configuración de Vite](vite.config.js) genera rutas relativas para que las imágenes, las fuentes y los módulos se encuentren bajo `/estanque-de-ecos/`.
