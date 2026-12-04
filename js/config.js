/**
 * Ajustes generales del regalo.
 */
(function (Regalo) {
  'use strict';

  Regalo.config = Object.freeze({
    /**
     * Segundos por foto en el modo recuerdos: duración de la voz / número de fotos,
     * dentro de este rango. Con la carta de 6:21 cada foto dura ~14.7 s y la última
     * ("Te amo") coincide con el final del audio.
     */
    secondsPerPhoto: Object.freeze({ min: 4, max: 16 }),
    /** Duración por foto cuando aún no hay audio (vista previa). */
    previewSecondsPerPhoto: 5,
    /** Fotos apiladas a la vez en el collage del modo recuerdos. */
    pileSize: Object.freeze({ mobile: 4, desktop: 7 }),
    /** Tiempo que dura la animación del sobre antes de mostrar la página (ms). */
    envelopeDuration: 2000,
  });
})((window.Regalo = window.Regalo || {}));
