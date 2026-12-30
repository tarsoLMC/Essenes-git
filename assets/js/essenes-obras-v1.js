/* Profundidade leve nas esculturas: acompanham a rolagem e, no computador, o ponteiro. */
(() => {
  'use strict';
  const obras = [...document.querySelectorAll('.palco .obra')];
  if (!obras.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let pedido = 0, px = 0, py = 0;
  const desenhar = () => {
    pedido = 0;
    obras.forEach(o => {
      const r = o.parentElement.getBoundingClientRect();
      if (!r.height || r.bottom < 0 || r.top > innerHeight) return;
      const d = Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight));
      o.style.setProperty('--y', (d * 22).toFixed(1) + 'px');
      o.style.setProperty('--gx', (px * 7).toFixed(2) + 'deg');
      o.style.setProperty('--gy', (py * -4).toFixed(2) + 'deg');
    });
  };
  const agendar = () => { if (!pedido) pedido = requestAnimationFrame(desenhar); };
  addEventListener('scroll', agendar, {passive: true});
  addEventListener('resize', agendar);
  if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; agendar(); }, {passive: true});
  agendar();
})();
