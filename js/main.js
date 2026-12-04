/**
 * Punto de entrada: conecta los módulos del regalo.
 */
(function (Regalo) {
  'use strict';

  const { $ } = Regalo.utils;
  const { photos, config } = Regalo;

  const reveal = Regalo.reveal.init();
  const hero = Regalo.hero.init();

  const lightbox = Regalo.createLightbox({ dialog: $('[data-lightbox]'), photos });
  Regalo.gallery.init({ list: $('[data-gallery]'), photos, lightbox, reveal });

  const clock = Regalo.createVoiceClock($('[data-voice-audio]'), {
    previewDuration: photos.length * config.previewSecondsPerPhoto,
  });
  const cinema = Regalo.createCinema({ dialog: $('[data-cinema]'), clock, photos });
  Regalo.voiceLetter.init({ clock, cinema });

  Regalo.wish.init();

  Regalo.gate.init({
    onOpen() {
      document.body.classList.add('is-ready');
      hero.start();
    },
  });
})(window.Regalo);
