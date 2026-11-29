/* Abertura Essenes: breve em acessos externos, sem cookies ou armazenamento. */
(() => {
  'use strict';
  const intro = document.getElementById('essenes-intro');
  if (!intro) return;
  const root = document.documentElement;
  const button = intro.querySelector('button');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = window.matchMedia('(max-width:760px)');
  const navigation = window.performance?.getEntriesByType?.('navigation')?.[0]?.type;
  let internal = false;
  try { internal = Boolean(document.referrer) && new URL(document.referrer).origin === location.origin; } catch (_) {}
  if (location.hash || preference.matches || document.hidden || internal || navigation === 'reload' || navigation === 'back_forward') {
    root.classList.add('es-intro-arrived');
    return;
  }
  let holdTimer, exitTimer, safetyTimer;
  let finished = true, closing = false;

  const clearTimers = () => {
    clearTimeout(holdTimer); clearTimeout(exitTimer); clearTimeout(safetyTimer);
  };
  const finish = (restore = true) => {
    if (finished) return;
    finished = true;
    clearTimers();
    const moveFocus = restore && intro.contains(document.activeElement);
    intro.hidden = true;
    root.classList.remove('es-intro-open', 'es-intro-leaving');
    root.classList.add('es-intro-arrived');
    document.removeEventListener('keydown', onKey);
    if (moveFocus) {
      let content = document.getElementById('conteudo');
      if (location.hash.length > 1) {
        try { content = document.getElementById(decodeURIComponent(location.hash.slice(1))) || content; } catch (_) {}
      }
      if (content) {
        const hadTabindex = content.hasAttribute('tabindex');
        if (!hadTabindex) content.setAttribute('tabindex', '-1');
        content.focus({preventScroll: true});
        if (!hadTabindex) content.addEventListener('blur', () => content.removeAttribute('tabindex'), {once:true});
      }
    }
  };
  const close = () => {
    if (closing || finished) return;
    closing = true;
    if (preference.matches) { finish(); return; }
    root.classList.add('es-intro-leaving', 'es-intro-arrived');
    exitTimer = setTimeout(finish, 220);
  };
  const onKey = event => {
    if (event.key === 'Escape') { event.preventDefault(); close(); }
    else if (event.key === 'Tab') {
      const controls=[...intro.querySelectorAll('button,a[href]')];
      const position=controls.indexOf(document.activeElement);
      const next=event.shiftKey?(position<=0?controls.length-1:position-1):(position+1)%controls.length;
      event.preventDefault();controls[next].focus({preventScroll:true});
    }
  };
  const start = () => {
    if (document.hidden) return;
    clearTimers();
    intro.hidden = true;
    root.classList.remove('es-intro-open', 'es-intro-leaving', 'es-intro-arrived');
    intro.classList.toggle('es-intro-static', preference.matches);
    finished = false; closing = false;
    safetyTimer = setTimeout(finish, 1500);
    holdTimer = setTimeout(close, mobile.matches ? 700 : 1000);
    root.classList.add('es-intro-open');
    intro.hidden = false;
    intro.focus({preventScroll:true});
    document.addEventListener('keydown', onKey);
  };
  button.addEventListener('click', close);
  window.addEventListener('pagehide', () => finish(false));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !finished) finish(false);
  });
  const onPreference = () => {
    intro.classList.toggle('es-intro-static', preference.matches);
    if (preference.matches && !finished) finish();
  };
  if (preference.addEventListener) preference.addEventListener('change', onPreference);
  else preference.addListener(onPreference);
  start();
})();
