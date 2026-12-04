/**
 * Sobre de bienvenida: bloquea la página hasta que Valentina lo abre.
 */
(function (Regalo) {
  'use strict';

  const { $, $$, lockScroll, prefersReducedMotion } = Regalo.utils;

  function init({ onOpen }) {
    const gate = $('[data-gate]');
    const trigger = $('[data-gate-open]', gate);
    const pageRegions = $$('main, footer');

    const setPageInert = (inert) => pageRegions.forEach((region) => (region.inert = inert));

    function removeGate(event) {
      if (event.target === gate) gate.remove();
    }

    function reveal() {
      gate.classList.add('is-leaving');
      lockScroll(false);
      setPageInert(false);
      onOpen();
      gate.addEventListener('transitionend', removeGate);
    }

    function open() {
      gate.classList.add('is-open');
      const delay = prefersReducedMotion() ? 0 : Regalo.config.envelopeDuration;
      window.setTimeout(reveal, delay);
    }

    lockScroll(true);
    setPageInert(true);
    trigger.addEventListener('click', open, { once: true });
  }

  Regalo.gate = { init };
})((window.Regalo = window.Regalo || {}));
