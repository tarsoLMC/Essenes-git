/* Home-only anchors. Shared navigation, FAQ and metrics keep their existing code. */
(() => {
  'use strict';

  const openLinkedDetails = () => {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
    if (!id) return;
    const target = document.getElementById(id);
    if (target?.matches('details')) {
      const more = target.closest('.eh-faq-more');
      if (more && more !== target) more.open = true;
      target.open = true;
      if (more && more !== target) requestAnimationFrame(() => target.scrollIntoView({block: 'start'}));
    }
  };
  openLinkedDetails();
  window.addEventListener('hashchange', openLinkedDetails);

  const nav = document.querySelector('.desktop-nav');
  if (!nav || !('IntersectionObserver' in window)) return;

  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const id = entry.target.id || 'inicio';
      for (const link of links) {
        const active = link.getAttribute('href') === '#' + id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, {rootMargin: '-15% 0px -60% 0px'});
  for (const section of document.querySelectorAll('.eh-hero, #alexandre, #sessao, #reconhecer, #depoimentos, section#servicos, #duvidas, #conversar')) {
    observer.observe(section);
  }
})();
