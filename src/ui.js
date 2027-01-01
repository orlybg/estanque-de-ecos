import { chapters } from './game.js'

export function controls(game, sound, reset) {
  const $ = (id) => document.getElementById(id)
  const dialog = document.querySelector('dialog')
  const announcement = document.querySelector('.announcement')
  const chapter = $('chapter'),
    progress = $('progress'),
    message = $('message')
  const audio = $('audio')
  const numeral = ['I', 'II', 'III']
  const help = [
    'Toca el agua o arrastra en cualquier dirección. El koi seguirá tu dedo o el puntero. Nada sobre cada destello dorado para recogerlo.',
    'El koi azul repite tu recorrido cuatro segundos después. Cruza la luz azul y quédate en la dorada. Cuando los dos peces enciendan sus luces a la vez, aparecerá otro par.',
    'Dibuja un círculo alrededor de cada capullo antes de que llegue tu eco. El aro rosa te muestra cuánto falta. Puedes girar hacia cualquiera de los dos lados.',
  ]
  let phase, prevDone, anim
  function label() {
    const title = sound.on ? 'Silenciar' : 'Activar sonido'
    audio.ariaPressed = String(sound.on)
    audio.title = audio.ariaLabel = title
  }
  label()
  audio.onclick = () => {
    sound.toggle()
    label()
  }
  function open(restarting) {
    $('dialog-title').textContent = restarting
      ? '¿Volver al inicio?'
      : game.free
      ? 'El jardín es tuyo'
      : chapters[game.chapter]
    $('description').textContent = restarting
      ? 'Empezarás de nuevo con el primer grupo de luces.'
      : game.free
      ? 'Dibuja un círculo en cualquier rincón del agua. Una flor se abrirá dentro de tu trazo.'
      : game.crown
      ? 'Rodea las tres flores juntas siguiendo el aro rosa. Cierra la vuelta en menos de cuatro segundos, sin atravesar el centro.'
      : help[game.paired ? 1 : game.chapter]
    $('source').hidden = restarting
    $('confirm').hidden = !restarting
    $('close').textContent = restarting ? 'Cancelar' : 'Seguir jugando'
    dialog.showModal()
  }
  $('help').onclick = () => open(false)
  $('reset').onclick = () => {
    if (!game.started) reset()
    else open(true)
  }
  $('close').onclick = () => dialog.close()
  $('confirm').onclick = () => {
    dialog.close()
    anim?.cancel()
    reset()
  }
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog && !dialog.matches(':hover')) dialog.close()
  })
  function announce(text) {
    anim?.cancel()
    announcement.textContent = text
    anim = announcement.animate(
      [
        { opacity: 0, transform: 'translateY(12px)' },
        { opacity: 1, offset: 0.18, transform: 'translateY(0)' },
        { opacity: 1, offset: 0.73, transform: 'translateY(-3px)' },
        { opacity: 0, transform: 'translateY(-12px)' },
      ],
      { duration: 3500 }
    )
  }
  function update() {
    const key = game.chapter + ':' + game.free
    if (phase !== key) {
      phase = key
      const parts = chapter.querySelectorAll('span')
      parts[0].textContent = game.free ? '∞' : numeral[game.chapter]
      parts[1].textContent = game.free ? 'Jardín libre' : chapters[game.chapter]
    }
    if (prevDone !== game.done || progress.childElementCount !== game.count) {
      prevDone = game.done
      progress.replaceChildren(
        ...Array.from({ length: game.count }, (_, i) => {
          const mark = document.createElement('i')
          mark.classList.toggle('on', i < game.done)
          return mark
        })
      )
    }
    progress.hidden = game.free
    $('gesture').style.display = game.started ? 'none' : ''
    const text = game.hint()
    if (text !== message.textContent) {
      message.textContent = text
      message.animate(
        [
          { opacity: 0.1, transform: 'translateY(3px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 320 }
      )
    }
  }
  return {
    update,
    announce,
    get paused() {
      return dialog.open
    },
  }
}
