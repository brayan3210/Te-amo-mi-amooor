/**
 * Hero: corazones flotando y collage que sigue suavemente al puntero.
 */
(function (Regalo) {
  'use strict';

  const { $, prefersReducedMotion } = Regalo.utils;

  /** Mueve el collage hacia el puntero; cada foto usa su propia --depth (px). */
  function enableParallax(hero, collage) {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover || prefersReducedMotion()) return;

    let frameId = 0;

    hero.addEventListener('pointermove', (event) => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        const bounds = hero.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
        const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
        collage.style.setProperty('--px', x.toFixed(3));
        collage.style.setProperty('--py', y.toFixed(3));
      });
    });

    hero.addEventListener('pointerleave', () => {
      collage.style.setProperty('--px', 0);
      collage.style.setProperty('--py', 0);
    });
  }

  function init() {
    const hero = $('[data-hero]');
    const hearts = Regalo.createParticles($('[data-hero-hearts]', hero));

    enableParallax(hero, $('[data-hero-collage]', hero));

    return {
      start() {
        hearts.startAmbient();
        $('#hero-title').focus({ preventScroll: true });
      },
    };
  }

  Regalo.hero = { init };
})((window.Regalo = window.Regalo || {}));
