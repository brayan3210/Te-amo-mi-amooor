/**
 * Reloj de la carta a voz.
 * Usa el <audio> cuando el archivo existe; si aún no está (o falla), entra en
 * modo "preview": simula una duración para que el modo recuerdos funcione igual.
 *
 * Eventos: ready, mode, play, pause, tick, ended.
 */
(function (Regalo) {
  'use strict';

  const { clamp, createEmitter } = Regalo.utils;

  const MODE = Object.freeze({ PENDING: 'pending', VOICE: 'voice', PREVIEW: 'preview' });

  function createVoiceClock(audio, { previewDuration }) {
    const events = createEmitter();
    let mode = MODE.PENDING;
    let playing = false;
    let started = false;
    let ended = false;
    let previewTime = 0;
    let lastFrame = 0;

    const usesVoice = () => mode !== MODE.PREVIEW;
    const getDuration = () => (usesVoice() ? audio.duration || 0 : previewDuration);
    const getCurrentTime = () => (usesVoice() ? audio.currentTime : previewTime);

    function snapshot() {
      const duration = getDuration();
      const currentTime = clamp(getCurrentTime(), 0, duration || Infinity);
      return { currentTime, duration, progress: duration ? currentTime / duration : 0 };
    }

    function setPlaying(value) {
      playing = value;
      events.emit(value ? 'play' : 'pause', snapshot());
      if (value) startTicking();
    }

    function finish() {
      playing = false;
      ended = true;
      events.emit('tick', snapshot());
      events.emit('ended', snapshot());
    }

    function tick(now) {
      if (!playing) return;
      if (mode === MODE.PREVIEW) {
        // El timestamp de rAF puede ser anterior a performance.now(): nunca retroceder.
        previewTime += Math.max(0, now - lastFrame) / 1000;
        if (previewTime >= previewDuration) {
          previewTime = previewDuration;
          finish();
          return;
        }
      }
      lastFrame = now;
      events.emit('tick', snapshot());
      requestAnimationFrame(tick);
    }

    function startTicking() {
      lastFrame = performance.now();
      requestAnimationFrame(tick);
    }

    function switchToPreview() {
      if (mode === MODE.PREVIEW) return;
      mode = MODE.PREVIEW;
      events.emit('mode', mode);
      events.emit('ready', snapshot());
    }

    audio.addEventListener('loadedmetadata', () => {
      if (mode === MODE.PREVIEW) return;
      mode = MODE.VOICE;
      events.emit('mode', mode);
      events.emit('ready', snapshot());
    });
    audio.addEventListener('error', switchToPreview);
    audio.addEventListener('play', () => usesVoice() && setPlaying(true));
    audio.addEventListener('pause', () => usesVoice() && !audio.ended && setPlaying(false));
    audio.addEventListener('ended', () => usesVoice() && finish());

    async function play() {
      if (playing) return;
      if (ended) seek(0);
      started = true;
      ended = false;

      if (usesVoice()) {
        try {
          await audio.play();
          return;
        } catch (error) {
          if (error.name === 'NotAllowedError') return;
          switchToPreview();
        }
      }
      setPlaying(true);
    }

    function pause() {
      if (!playing) return;
      if (usesVoice()) audio.pause();
      else setPlaying(false);
    }

    function seek(seconds) {
      const target = Math.max(0, Math.min(seconds, getDuration()));
      if (usesVoice()) audio.currentTime = target;
      else previewTime = target;
      ended = false;
      events.emit('tick', snapshot());
    }

    return {
      on: events.on,
      play,
      pause,
      seek,
      toggle: () => (playing ? pause() : play()),
      snapshot,
      get mode() {
        return mode;
      },
      get duration() {
        return getDuration();
      },
      get isPlaying() {
        return playing;
      },
      get isStarted() {
        return started;
      },
      get isEnded() {
        return ended;
      },
    };
  }

  Regalo.createVoiceClock = createVoiceClock;
  Regalo.createVoiceClock.MODE = MODE;
})((window.Regalo = window.Regalo || {}));
