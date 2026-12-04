/**
 * Corazones en <canvas>: flotando de fondo (ambiente) o en explosión (burst).
 * El bucle solo corre cuando hay algo que dibujar y el canvas está visible.
 */
(function (Regalo) {
  'use strict';

  const { prefersReducedMotion } = Regalo.utils;

  const HEART = new Path2D(
    'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
  );
  const HEART_SIZE = 24;
  const DEFAULT_COLORS = ['#f472b6', '#fbcfe8', '#db2777', '#f3d9a4', '#e7c27d'];
  const AREA_PER_FLOATING_HEART = 26000;
  const MAX_FLOATING = 38;
  const GRAVITY = 560;

  const random = (min, max) => min + Math.random() * (max - min);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function createParticles(canvas, { colors = DEFAULT_COLORS, floatingOpacity = [0.12, 0.45] } = {}) {
    const context = canvas.getContext('2d');
    const reducedMotion = prefersReducedMotion();
    let particles = [];
    let width = 0;
    let height = 0;
    let ambient = false;
    let visible = true;
    let running = false;
    let lastTime = 0;

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (ambient) fillAmbient();
    }

    function floatingTarget() {
      return Math.min(MAX_FLOATING, Math.round((width * height) / AREA_PER_FLOATING_HEART));
    }

    function createFloating(anywhere) {
      return {
        kind: 'float',
        x: random(0, width),
        y: anywhere ? random(0, height) : height + 30,
        size: random(9, 22),
        speed: random(14, 34),
        sway: random(10, 26),
        phase: random(0, Math.PI * 2),
        rotation: random(-0.35, 0.35),
        alpha: random(...floatingOpacity),
        color: pick(colors),
      };
    }

    function createBurst(x, y) {
      const angle = random(0, Math.PI * 2);
      const speed = random(160, 540);
      return {
        kind: 'burst',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 280,
        size: random(9, 20),
        rotation: random(-0.6, 0.6),
        spin: random(-3, 3),
        alpha: 1,
        age: 0,
        life: random(1.6, 2.6),
        color: pick(colors),
      };
    }

    function fillAmbient() {
      const floating = particles.filter((particle) => particle.kind === 'float').length;
      for (let i = floating; i < floatingTarget(); i += 1) particles.push(createFloating(true));
    }

    function update(delta, time) {
      particles = particles.filter((particle) => {
        if (particle.kind === 'float') {
          particle.y -= particle.speed * delta;
          particle.drawX = particle.x + Math.sin(time / 1000 + particle.phase) * particle.sway;
          if (particle.y < -30) {
            if (!ambient) return false;
            Object.assign(particle, createFloating(false));
          }
          return true;
        }

        particle.age += delta;
        particle.vy += GRAVITY * delta;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.vx *= 0.985;
        particle.rotation += particle.spin * delta;
        particle.drawX = particle.x;
        particle.alpha = Math.max(0, 1 - particle.age / particle.life);
        return particle.age < particle.life;
      });
    }

    function draw() {
      context.clearRect(0, 0, width, height);
      particles.forEach((particle) => {
        const scale = particle.size / HEART_SIZE;
        context.save();
        context.globalAlpha = particle.alpha;
        context.fillStyle = particle.color;
        context.translate(particle.drawX ?? particle.x, particle.y);
        context.rotate(particle.rotation);
        context.scale(scale, scale);
        context.translate(-HEART_SIZE / 2, -HEART_SIZE / 2);
        context.fill(HEART);
        context.restore();
      });
    }

    function frame(time) {
      const shouldRun = visible && !document.hidden && (ambient || particles.length > 0);
      if (!shouldRun) {
        running = false;
        if (!particles.length) context.clearRect(0, 0, width, height);
        return;
      }
      const delta = Math.min((time - lastTime) / 1000, 0.05);
      lastTime = time;
      update(delta, time);
      draw();
      requestAnimationFrame(frame);
    }

    function wake() {
      if (running) return;
      running = true;
      lastTime = performance.now();
      requestAnimationFrame(frame);
    }

    new ResizeObserver(resize).observe(canvas);

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    }).observe(canvas);

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) wake();
    });

    return {
      startAmbient() {
        if (reducedMotion) return;
        ambient = true;
        fillAmbient();
        wake();
      },
      stopAmbient() {
        ambient = false;
      },
      /** Explosión de corazones desde (x, y) en coordenadas del canvas. */
      burst(x, y, count = 70) {
        if (reducedMotion) return;
        for (let i = 0; i < count; i += 1) particles.push(createBurst(x, y));
        wake();
      },
    };
  }

  Regalo.createParticles = createParticles;
})((window.Regalo = window.Regalo || {}));
