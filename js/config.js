/**
 * Ajustes generales del regalo.
 */
(function (Regalo) {
  'use strict';

  Regalo.config = Object.freeze({
    /** Segundos que dura cada foto en el modo recuerdos mientras suena la voz. */
    secondsPerPhoto: Object.freeze({ min: 4, max: 12 }),
    /** Duración por foto cuando aún no hay audio (vista previa). */
    previewSecondsPerPhoto: 5,
    /** Fotos apiladas a la vez en el collage del modo recuerdos. */
    pileSize: Object.freeze({ mobile: 4, desktop: 7 }),
    /** Tiempo que dura la animación del sobre antes de mostrar la página (ms). */
    envelopeDuration: 2000,
  });
})((window.Regalo = window.Regalo || {}));
