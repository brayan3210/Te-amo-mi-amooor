/**
 * Pide un deseo: soplar (o volver a encender) la vela de la torta.
 */
(function (Regalo) {
  'use strict';

  const { $ } = Regalo.utils;

  const LABELS = Object.freeze({ lit: 'Soplar la vela', blown: 'Encender otra vez' });

  function init() {
    const section = $('[data-wish]');
    const ui = {
      cake: $('[data-cake]', section),
      flame: $('[data-cake-flame]', section),
      button: $('[data-wish-blow]', section),
      label: $('[data-wish-label]', section),
      message: $('[data-wish-message]', section),
    };
    const confetti = Regalo.createParticles($('[data-wish-confetti]', section));
    const messageHtml = ui.message.innerHTML;
    let blown = false;

    function celebrate() {
      const canvasBox = section.getBoundingClientRect();
      const flameBox = ui.flame.getBoundingClientRect();
      confetti.burst(flameBox.left - canvasBox.left + flameBox.width / 2, flameBox.top - canvasBox.top, 110);
    }

    function toggle() {
      if (!blown) celebrate();
      blown = !blown;
      section.classList.toggle('is-blown', blown);
      ui.label.textContent = blown ? LABELS.blown : LABELS.lit;
      // El mensaje se inserta al soplar para que los lectores de pantalla lo anuncien.
      ui.message.innerHTML = blown ? messageHtml : '';
    }

    ui.message.innerHTML = '';
    ui.button.addEventListener('click', toggle);
    ui.cake.addEventListener('click', toggle);
  }

  Regalo.wish = { init };
})((window.Regalo = window.Regalo || {}));
