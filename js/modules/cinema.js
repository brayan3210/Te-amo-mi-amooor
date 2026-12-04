/**
 * Modo recuerdos: mientras suena la voz, las fotos caen una sobre otra
 * formando un collage. La foto visible depende del tiempo del audio,
 * así que todo queda sincronizado aunque se adelante o retroceda.
 */
(function (Regalo) {
  'use strict';

  const { $, $$, clamp, createElement, createEmitter, formatTime, lockScroll, photoSrc, preloadImage, seededRandom } =
    Regalo.utils;
  const { secondsPerPhoto, previewSecondsPerPhoto, pileSize } = Regalo.config;
  const { MODE } = Regalo.createVoiceClock;

  const CARD_EXIT_MS = 900;
  const CAPTION_FADE_MS = 350;
  const SEEK_STEPS = 1000;

  function createCinema({ dialog, clock, photos }) {
    const ui = {
      stage: $('[data-cinema-stage]', dialog),
      caption: $('[data-cinema-caption]', dialog),
      ambient: $$('[data-cinema-ambient]', dialog),
      toggle: $('[data-cinema-toggle]', dialog),
      time: $('[data-cinema-time]', dialog),
      duration: $('[data-cinema-duration]', dialog),
      seek: $('[data-cinema-seek]', dialog),
      note: $('[data-cinema-note]', dialog),
      finale: $('[data-cinema-finale]', dialog),
      replay: $('[data-cinema-replay]', dialog),
    };
    const events = createEmitter();
    const hearts = Regalo.createParticles($('[data-cinema-hearts]', dialog));
    const wide = window.matchMedia('(min-width: 900px), (orientation: landscape) and (min-width: 640px)');
    let currentIndex = -1;
    let ambientSlot = 0;
    let isSeeking = false;
    let captionTimer = 0;

    /* ---------- Tiempo → foto ---------- */

    function slideSeconds() {
      const { duration } = clock;
      if (!duration) return previewSecondsPerPhoto;
      return clamp(duration / photos.length, secondsPerPhoto.min, secondsPerPhoto.max);
    }

    function indexAt(seconds) {
      const lastMoment = Math.max(0, clock.duration - 0.01);
      return Math.floor(clamp(seconds, 0, lastMoment) / slideSeconds()) % photos.length;
    }

    /* ---------- Collage ---------- */

    const pileLimit = () => (wide.matches ? pileSize.desktop : pileSize.mobile);

    /**
     * Posición estable por foto: el collage se ve igual al retroceder.
     * Unidades cqw/cqh: relativas al escenario, no a la ventana.
     */
    function placement(index) {
      const random = seededRandom(index + 1);
      const spread = (range) => ((random() * 2 - 1) * range).toFixed(2);
      return {
        dx: `${spread(wide.matches ? 26 : 9)}cqw`,
        dy: `${spread(5)}cqh`,
        rot: `${spread(9)}deg`,
      };
    }

    function buildCard(index) {
      const photo = photos[index];
      const { dx, dy, rot } = placement(index);
      const card = createElement('figure', { className: 'polaroid polaroid--blank cinema__card' });
      card.style.setProperty('--ratio', (photo.width / photo.height).toFixed(4));
      card.style.setProperty('--dx', dx);
      card.style.setProperty('--dy', dy);
      card.style.setProperty('--rot', rot);

      const frame = createElement('div', { className: 'cinema__frame' });
      frame.append(createElement('img', { attrs: { src: photoSrc(photo), alt: '', decoding: 'async' } }));
      card.append(frame);
      return card;
    }

    function trimPile() {
      const cards = $$('.cinema__card:not(.is-leaving)', ui.stage);
      cards.slice(0, Math.max(0, cards.length - pileLimit())).forEach((card) => {
        card.classList.add('is-leaving');
        window.setTimeout(() => card.remove(), CARD_EXIT_MS);
      });
    }

    function placeOnTop(card) {
      $('.is-top', ui.stage)?.classList.replace('is-top', 'is-buried');
      card.classList.add('is-top', 'is-entering');
      card.addEventListener('animationend', (event) => {
        if (event.target === card) card.classList.remove('is-entering');
      });
      ui.stage.append(card);
      trimPile();
    }

    function rebuildPile(index) {
      ui.stage.replaceChildren();
      for (let back = pileLimit() - 1; back >= 1; back -= 1) {
        if (index - back < 0) continue;
        const card = buildCard(index - back);
        card.classList.add('is-buried');
        ui.stage.append(card);
      }
      placeOnTop(buildCard(index));
    }

    function updateCaption(text) {
      window.clearTimeout(captionTimer);
      ui.caption.classList.add('is-changing');
      captionTimer = window.setTimeout(() => {
        ui.caption.textContent = text;
        ui.caption.classList.remove('is-changing');
      }, CAPTION_FADE_MS);
    }

    function updateAmbient(photo) {
      ambientSlot = 1 - ambientSlot;
      const incoming = ui.ambient[ambientSlot];
      const outgoing = ui.ambient[1 - ambientSlot];
      incoming.src = photoSrc(photo, 'thumb');
      incoming
        .decode()
        .catch(() => {})
        .then(() => {
          incoming.classList.add('is-active');
          outgoing.classList.remove('is-active');
        });
    }

    function showPhoto(index) {
      const isNext = currentIndex >= 0 && index === (currentIndex + 1) % photos.length;
      dialog.style.setProperty('--slide', `${slideSeconds()}s`);

      if (isNext) placeOnTop(buildCard(index));
      else rebuildPile(index);

      currentIndex = index;
      updateCaption(photos[index].caption);
      updateAmbient(photos[index]);
      preloadImage(photoSrc(photos[(index + 1) % photos.length]));
    }

    /* ---------- Controles ---------- */

    function renderProgress({ currentTime, duration, progress }) {
      ui.time.textContent = formatTime(currentTime);
      ui.duration.textContent = formatTime(duration);
      ui.seek.style.setProperty('--fill', `${(progress * 100).toFixed(2)}%`);
      if (!isSeeking) ui.seek.value = Math.round(progress * SEEK_STEPS);
    }

    function renderPlayState() {
      ui.toggle.classList.toggle('is-playing', clock.isPlaying);
      ui.toggle.setAttribute('aria-label', clock.isPlaying ? 'Pausar la carta' : 'Reproducir la carta');
    }

    function showFinale() {
      ui.finale.hidden = false;
      hearts.burst(dialog.clientWidth / 2, dialog.clientHeight * 0.42, 90);
      ui.replay.focus();
    }

    function hideFinale() {
      ui.finale.hidden = true;
    }

    /* ---------- Apertura / cierre ---------- */

    function open() {
      if (dialog.open) return;
      const state = clock.snapshot();
      currentIndex = -1;
      dialog.showModal();
      lockScroll(true);
      hearts.startAmbient();
      ui.finale.hidden = !clock.isEnded;
      renderProgress(state);
      renderPlayState();
      showPhoto(indexAt(state.currentTime));
      events.emit('open');
    }

    function close() {
      dialog.close();
    }

    dialog.addEventListener('close', () => {
      lockScroll(false);
      hearts.stopAmbient();
      events.emit('close');
    });

    $$('[data-cinema-close]', dialog).forEach((button) => button.addEventListener('click', close));
    ui.toggle.addEventListener('click', () => clock.toggle());
    ui.replay.addEventListener('click', () => {
      hideFinale();
      clock.play();
    });

    ui.seek.addEventListener('input', () => {
      isSeeking = true;
      clock.seek((ui.seek.value / SEEK_STEPS) * clock.duration);
    });
    ui.seek.addEventListener('change', () => {
      isSeeking = false;
    });

    wide.addEventListener('change', () => {
      if (dialog.open && currentIndex >= 0) rebuildPile(currentIndex);
    });

    /* ---------- Sincronía con la voz ---------- */

    clock.on('tick', (state) => {
      if (!dialog.open) return;
      renderProgress(state);
      const index = indexAt(state.currentTime);
      if (index !== currentIndex) showPhoto(index);
    });
    clock.on('ready', renderProgress);
    clock.on('mode', (mode) => {
      ui.note.hidden = mode !== MODE.PREVIEW;
    });
    clock.on('play', () => {
      hideFinale();
      renderPlayState();
    });
    clock.on('pause', renderPlayState);
    clock.on('ended', () => {
      renderPlayState();
      if (dialog.open) showFinale();
    });

    return {
      open,
      close,
      on: events.on,
      get isOpen() {
        return dialog.open;
      },
    };
  }

  Regalo.createCinema = createCinema;
})((window.Regalo = window.Regalo || {}));
