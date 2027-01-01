# Estanque de ecos

Un juguete 3D de unos 3 a 5 minutos hecho con Three.js, JavaScript y Vite. Requiere Node.js 20 (desde 20.19) o 22.12 en adelante y un navegador con WebGL 2.

## Jugar

Usa `npm ci` solo si faltan las dependencias o necesitas reinstalarlas. Si el servidor del proyecto ya está activo, reutiliza su URL. Para iniciarlo desde la raíz del proyecto, ejecuta lo siguiente.

```sh
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Abre [el juego local](http://127.0.0.1:5173/). Si el puerto está ocupado por otro proyecto, elige uno libre y usa la URL que imprime Vite. Toca el agua, haz clic o arrastra para que el koi siga tu trazo. También puedes usar las flechas. El botón de ayuda pausa la partida y da una pista sobre la etapa actual. Al terminar puedes seguir jugando libremente.

## Verificar y servir la versión de producción

```sh
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Detén el servidor con Ctrl+C en su terminal. El build queda en `dist/`. El juego genera la geometría, las texturas y los sonidos en el navegador. Las fuentes Cormorant Garamond y DM Sans se sirven localmente.
