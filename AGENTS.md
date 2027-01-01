# Estanque de ecos

## Entorno

- Trabaja exclusivamente en la raíz de la copia actual del proyecto. Compruébala con `git rev-parse --show-toplevel`. No recrees ni uses la ubicación anterior en Documentos.
- Lee primero `README.md`, `package.json`, `vite.config.js` y `.gitignore`.
- Usa npm y Node.js (versión comprobada 24.18.0). Las dependencias están instaladas. Ejecuta `npm ci` solo si faltan o es necesario reinstalarlas.
- El juego usa JavaScript con módulos ES, Three.js 0.177.0, Vite 8.1.7 y WebGL 2. Mantén la lógica de `src/game.js` independiente del renderizado para probarla con Node. `src/main.js` conecta los controles, la escena, el sonido y la interfaz.

## Servidor local

Cuando el usuario pida iniciar o detener el servidor, hazlo y confirma el resultado.

1. Comprueba si Vite ya sirve este proyecto, incluso en otro puerto. Usa `lsof -nP -iTCP -sTCP:LISTEN`, `ps -p PID -o command=` y `lsof -a -p PID -d cwd` para cotejar el comando y el directorio. Distingue desarrollo de preview. Reutiliza el servidor correspondiente si ya está activo.
2. Para desarrollo ejecuta `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort`. Si el puerto está ocupado por otro proyecto, elige un puerto libre y sustituye el número. Confirma que responde la página del juego y comunica la URL efectiva. La habitual es `http://127.0.0.1:5173/`.
3. Conserva en la sesión el terminal, el PID de Vite y el puerto. Para detenerlo, usa Ctrl+C en ese terminal. Si la sesión se perdió, vuelve a verificar el PID, el comando, el directorio y el puerto antes de enviar `kill -TERM PID`. Nunca uses `killall node` ni termines procesos ajenos.
4. Verifica que `lsof -nP -iTCP:5173 -sTCP:LISTEN` no muestre un proceso escuchando. Ajusta el puerto si se usó otro. Detén los servidores temporales al terminar la comprobación.

## Verificación

- Ejecuta `npm test` (usa `node --test`) y `npm run build`. Vite genera `dist/`.
- Para comprobar el build ejecuta `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`. Aplica las mismas comprobaciones de procesos y puertos.
- Si cambias la interacción o el aspecto, comprueba en el navegador el ratón, el tacto, la orientación de pantalla y la progresión hasta el jardín libre.

## Git

- La rama principal es `main`. Comprueba el estado y la identidad personal efectiva antes de crear commits. Respeta el perfil personal de esta ruta y no modifiques la configuración global.
- Mantén commits locales coherentes. Selecciona solo los cambios de la tarea y revisa `git diff --cached` antes del commit y `git status --short --branch` al terminar. Conserva el trabajo ajeno.
- Versiona código, pruebas, recursos, documentación, configuración y `package-lock.json`. Excluye dependencias instaladas, resultados generados, archivos privados y credenciales. Revisa el contenido además de las reglas de exclusión.
- Cada push a `main` activa `.github/workflows/pages.yml`. El flujo prueba el proyecto, compila y publica `dist/` en GitHub Pages. Conserva las rutas relativas de los recursos.
- No crees ni vincules remotos, hagas push o publiques sin confirmación del usuario. Investiga cualquier remoto existente antes de usarlo.
