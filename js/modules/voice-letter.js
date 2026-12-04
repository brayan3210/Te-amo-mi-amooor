/**
 * Carta a voz: botón principal, onda de voz, progreso y mini reproductor
 * flotante para seguir escuchando mientras se recorre la página.
 */
(function (Regalo) {
  'use strict';

  const { $, formatTime, seededRandom } = Regalo.utils;
  const { MODE } = Regalo.createVoiceClock;

  const WAVE_BARS = 40;
  const STATUS = Object.freeze({
    [MODE.PENDING]: 'Mientras me escuchas, nuestras fotos más lindas te van a acompañar.',
    [MODE.VOICE]: 'Mientras me escuchas, nuestras fotos más lindas te van a acompañar.',
    [MODE.PREVIEW]: 'Mi voz llega muy pronto. Mientras tanto, puedes ver nuestros recuerdos.',
  });

  /** Barras con forma de onda de voz (siempre iguales gracias a la semilla). */
  function buildWave(container) {
    const random = seededRandom(14);
    const bars = Array.from({ length: WAVE_BARS }, (_, index) => {
      const envelope = 0.45 + 0.55 * Math.sin((index / (WAVE_BARS - 1)) * Math.PI);
      const bar = document.createElement('i');
      bar.style.setProperty('--h', (0.22 + random() * 0.78 * envelope).toFixed(2));
      bar.style.setProperty('--d', random().toFixed(2));
      return bar;
    });
    container.append(...bars);
    return bars;
  }

  function labelFor(clock) {
    if (clock.isEnded) return 'Escuchar otra vez';
    if (clock.isPlaying) return 'Ver nuestros recuerdos';
    if (clock.isStarted) return 'Continuar escuchando';
    return 'Escuchar mi carta';
  }

  function init({ clock, cinema }) {
    const voice = $('[data-voice]');
    const ui = {
      play: $('[data-voice-play]', voice),
      label: $('[data-voice-label]', voice),
      time: $('[data-voice-time]', voice),
      duration: $('[data-voice-duration]', voice),
      ring: $('[data-voice-ring]', voice),
      status: $('[data-voice-status]', voice),
    };
    const miniPlayer = $('[data-mini-player]');
    const mini = {
      toggle: $('[data-mini-toggle]', miniPlayer),
      expand: $('[data-mini-expand]', miniPlayer),
      progress: $('[data-mini-progress]', miniPlayer),
    };
    const bars = buildWave($('[data-voice-wave]', voice));
    let voiceInView = false;

    function renderProgress({ currentTime, duration, progress }) {
      const playedBars = Math.round(progress * bars.length);
      ui.time.textContent = formatTime(currentTime);
      ui.duration.textContent = formatTime(duration);
      ui.ring.style.strokeDashoffset = String(100 - progress * 100);
      bars.forEach((bar, index) => bar.classList.toggle('is-played', index < playedBars));
      mini.progress.style.setProperty('--progress', progress.toFixed(4));
    }

    function renderMiniPlayer() {
      const visible = clock.isStarted && !clock.isEnded && !cinema.isOpen && !voiceInView;
      miniPlayer.classList.toggle('is-visible', visible);
      miniPlayer.inert = !visible;
    }

    function renderState() {
      voice.classList.toggle('is-playing', clock.isPlaying);
      voice.classList.toggle('is-started', clock.isStarted);
      ui.label.textContent = labelFor(clock);
      mini.toggle.classList.toggle('is-playing', clock.isPlaying);
      mini.toggle.setAttribute('aria-label', clock.isPlaying ? 'Pausar la carta' : 'Reproducir la carta');
      renderMiniPlayer();
    }

    ui.play.addEventListener('click', () => {
      clock.play();
      cinema.open();
    });
    mini.toggle.addEventListener('click', () => clock.toggle());
    mini.expand.addEventListener('click', () => cinema.open());

    clock.on('tick', renderProgress);
    clock.on('ready', renderProgress);
    clock.on('mode', (mode) => {
      ui.status.textContent = STATUS[mode];
    });
    ['play', 'pause', 'ended'].forEach((type) => clock.on(type, renderState));
    cinema.on('open', renderMiniPlayer);
    cinema.on('close', renderState);

    new IntersectionObserver(([entry]) => {
      voiceInView = entry.isIntersecting;
      renderMiniPlayer();
    }).observe(voice);

    ui.status.textContent = STATUS[clock.mode];
    renderState();
  }

  Regalo.voiceLetter = { init };
})((window.Regalo = window.Regalo || {}));
