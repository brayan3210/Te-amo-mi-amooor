/**
 * Visor de fotos a pantalla completa: flechas, teclado y gesto de deslizar.
 */
(function (Regalo) {
  'use strict';

  const { $, lockScroll, photoSrc, preloadImage } = Regalo.utils;

  const SWIPE_THRESHOLD = 50;

  function createLightbox({ dialog, photos }) {
    const ui = {
      image: $('[data-lightbox-image]', dialog),
      caption: $('[data-lightbox-caption]', dialog),
      counter: $('[data-lightbox-counter]', dialog),
    };
    let index = 0;
    let returnFocusTo = null;
    let swipeStartX = null;

    const wrap = (value) => (value + photos.length) % photos.length;

    function render() {
      const photo = photos[index];
      ui.image.src = photoSrc(photo);
      ui.image.alt = photo.alt;
      ui.image.width = photo.width;
      ui.image.height = photo.height;
      ui.caption.textContent = photo.caption;
      ui.counter.textContent = `${index + 1} / ${photos.length}`;

      ui.image.classList.remove('is-entering');
      void ui.image.offsetWidth; // reinicia la animación de entrada
      ui.image.classList.add('is-entering');

      preloadImage(photoSrc(photos[wrap(index + 1)]));
      preloadImage(photoSrc(photos[wrap(index - 1)]));
    }

    function go(step) {
      index = wrap(index + step);
      render();
    }

    function open(startIndex, trigger) {
      index = startIndex;
      returnFocusTo = trigger;
      render();
      dialog.showModal();
      lockScroll(true);
    }

    dialog.addEventListener('close', () => {
      lockScroll(false);
      returnFocusTo?.focus({ preventScroll: true });
    });

    dialog.addEventListener('click', (event) => {
      const action = event.target.closest('[data-lightbox-action]')?.dataset.lightboxAction;
      if (action === 'prev') go(-1);
      else if (action === 'next') go(1);
      else if (action === 'close' || event.target === dialog) dialog.close();
    });

    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') go(-1);
      if (event.key === 'ArrowRight') go(1);
    });

    dialog.addEventListener('pointerdown', (event) => {
      swipeStartX = event.clientX;
    });

    dialog.addEventListener('pointerup', (event) => {
      if (swipeStartX === null) return;
      const distance = event.clientX - swipeStartX;
      swipeStartX = null;
      if (Math.abs(distance) > SWIPE_THRESHOLD) go(distance < 0 ? 1 : -1);
    });

    return { open };
  }

  Regalo.createLightbox = createLightbox;
})((window.Regalo = window.Regalo || {}));
