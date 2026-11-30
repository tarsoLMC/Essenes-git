/* Animate only the decorative desktop indicator; existing navigation owns state. */
(() => {
  'use strict';
  const nav = document.querySelector('body.es-home-reference header.site-header .desktop-nav');
  if (!nav) return;
  const links = Array.from(nav.querySelectorAll(':scope > a'));
  if (!links.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const indicator = document.createElement('span');
  indicator.className = 'eh-glass-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  nav.prepend(indicator);
  let hover = null, focus = null, lastActive = links[0], current = null, animation = null;
  let frame = 0, nearTop = window.scrollY <= 8;
  const active = () => {
    const selected = links.find(link => link.hasAttribute('aria-current') || link.classList.contains('is-active'));
    if (selected) lastActive = selected;
    if (window.scrollY <= 8) lastActive = links[0];
    return lastActive;
  };
  const place = (animate = true) => {
    const target = hover || focus || active();
    if (!nav.getClientRects().length || !target.offsetWidth) return;
    const left = target.offsetLeft, width = target.offsetWidth;
    if (current === target && indicator.style.left === left + 'px' && indicator.style.width === width + 'px') return;
    const old = indicator.getBoundingClientRect();
    if (animation) { animation.cancel(); animation = null; }
    indicator.style.left = left + 'px';
    indicator.style.width = width + 'px';
    nav.classList.add('eh-glass-ready');
    const next = indicator.getBoundingClientRect();
    if (animate && current && old.width > 0 && next.width > 0 && !reduced.matches && typeof indicator.animate === 'function') {
      animation = indicator.animate([
        {transform: 'translateX(' + (old.left - next.left) + 'px) scaleX(' + (old.width / next.width) + ')'},
        {transform: 'translateX(0) scaleX(1)'}
      ], {duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)'});
    }
    current = target;
  };
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; place(); });
  };
  nav.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse') return;
    const link = event.target.closest('a');
    if (links.includes(link)) { hover = link; place(); }
  });
  nav.addEventListener('pointerleave', () => { hover = null; place(); });
  nav.addEventListener('focusin', event => {
    if (links.includes(event.target)) { focus = event.target; place(); }
  });
  nav.addEventListener('focusout', event => {
    focus = links.includes(event.relatedTarget) ? event.relatedTarget : null;
    place();
  });
  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (links.includes(link) && link.hash && link.pathname === location.pathname) { lastActive = link; schedule(); }
  });
  if ('MutationObserver' in window) {
    const observer = new MutationObserver(schedule);
    links.forEach(link => observer.observe(link, {attributes: true, attributeFilter: ['aria-current','class']}));
  }
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(nav);
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('scroll', () => {
    const next = window.scrollY <= 8;
    if (next !== nearTop) { nearTop = next; schedule(); }
  }, {passive:true});
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  if (reduced.addEventListener) reduced.addEventListener('change', () => { if (animation) animation.cancel(); animation = null; place(false); });
  place(false);
})();
