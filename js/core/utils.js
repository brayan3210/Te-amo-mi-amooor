/**
 * Utilidades compartidas por todos los módulos.
 * Se usan scripts clásicos (no ES modules) para que la página también
 * funcione abriendo index.html con doble clic, sin servidor.
 */
(function (Regalo) {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** Generador pseudoaleatorio con semilla: mismas posiciones en cada visita. */
  function seededRandom(seed) {
    let state = seed + 0x6d2b79f5;
    return function next() {
      state = Math.imul(state ^ (state >>> 15), state | 1);
      state ^= state + Math.imul(state ^ (state >>> 7), state | 61);
      return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
    };
  }

  function formatTime(totalSeconds) {
    if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes}:${String(seconds).padStart(2, '0')}`;
  }

  /** Emisor de eventos mínimo para comunicar módulos sin acoplarlos. */
  function createEmitter() {
    const listeners = new Map();

    return {
      on(type, handler) {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type).add(handler);
        return () => listeners.get(type).delete(handler);
      },
      emit(type, payload) {
        listeners.get(type)?.forEach((handler) => handler(payload));
      },
    };
  }

  function createElement(tag, { className, attrs = {}, text } = {}) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    Object.entries(attrs).forEach(([name, value]) => element.setAttribute(name, value));
    if (text) element.textContent = text;
    return element;
  }

  function photoSrc(photo, size = 'full') {
    return `assets/img/fotos/${size}/${photo.id}.webp`;
  }

  function preloadImage(src) {
    const image = new Image();
    image.decoding = 'async';
    image.src = src;
  }

  function lockScroll(locked) {
    document.body.classList.toggle('is-locked', locked);
  }

  Regalo.utils = Object.freeze({
    $,
    $$,
    clamp,
    prefersReducedMotion,
    seededRandom,
    formatTime,
    createEmitter,
    createElement,
    photoSrc,
    preloadImage,
    lockScroll,
  });
})((window.Regalo = window.Regalo || {}));
