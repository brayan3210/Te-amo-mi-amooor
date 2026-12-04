/**
 * Revela elementos al entrar en pantalla (.reveal y [data-words]).
 */
(function (Regalo) {
  'use strict';

  const { $$ } = Regalo.utils;

  /** Envuelve cada palabra en un <span class="word"> conservando etiquetas como <em>. */
  function splitWords(container) {
    let index = 0;

    const wrap = (content) => {
      const word = document.createElement('span');
      word.className = 'word';
      word.style.setProperty('--i', index++);
      word.append(content);
      return word;
    };

    Array.from(container.childNodes).forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        node.replaceWith(wrap(node.cloneNode(true)));
        return;
      }
      const fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        fragment.append(/\s+/.test(part) ? document.createTextNode(part) : wrap(part));
      });
      node.replaceWith(fragment);
    });
  }

  function init() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.15 }
    );

    const observe = (elements) => elements.forEach((element) => observer.observe(element));

    $$('[data-words]').forEach(splitWords);
    observe($$('.reveal, [data-words]'));

    return { observe };
  }

  Regalo.reveal = { init };
})((window.Regalo = window.Regalo || {}));
