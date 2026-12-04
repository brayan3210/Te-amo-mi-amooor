/**
 * Galería "Nuestros momentos": collage de polaroids generado desde los datos.
 */
(function (Regalo) {
  'use strict';

  const { createElement, photoSrc } = Regalo.utils;

  const TILTS = [-2.5, 1.8, -1.2, 2.6, -1.8, 1.2];
  const TAPE_EVERY = 3;
  const STAGGER_GROUP = 4;

  function buildItem(photo, index) {
    const item = createElement('li', { className: 'collage__item reveal' });
    item.style.setProperty('--i', index % STAGGER_GROUP);

    const button = createElement('button', {
      className: 'collage__button',
      attrs: { type: 'button', 'data-index': index },
    });
    button.style.setProperty('--tilt', `${TILTS[index % TILTS.length]}deg`);

    const polaroid = createElement('span', { className: 'polaroid' });
    const image = createElement('img', {
      attrs: {
        src: photoSrc(photo, 'thumb'),
        alt: photo.alt,
        width: photo.width,
        height: photo.height,
        loading: 'lazy',
        decoding: 'async',
      },
    });
    const caption = createElement('span', { className: 'polaroid__caption', text: photo.caption });
    polaroid.append(image, caption);

    if (index % TAPE_EVERY === 0) {
      const tapeClass = index % (TAPE_EVERY * 2) === 0 ? 'tape' : 'tape tape--gold';
      button.append(createElement('span', { className: tapeClass, attrs: { 'aria-hidden': 'true' } }));
    }
    button.append(polaroid);
    item.append(button);
    return item;
  }

  function init({ list, photos, lightbox, reveal }) {
    const items = photos.map(buildItem);
    list.append(...items);
    reveal.observe(items);

    list.addEventListener('click', (event) => {
      const button = event.target.closest('[data-index]');
      if (button) lightbox.open(Number(button.dataset.index), button);
    });
  }

  Regalo.gallery = { init };
})((window.Regalo = window.Regalo || {}));
