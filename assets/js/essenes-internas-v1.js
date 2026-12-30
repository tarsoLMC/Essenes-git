(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const menu = $('.menu'), painel = $('#menu-cel');
  if (menu && painel) {
    const fechar = () => { painel.hidden = true; menu.setAttribute('aria-expanded', 'false'); };
    menu.addEventListener('click', () => { painel.hidden = !painel.hidden; menu.setAttribute('aria-expanded', String(!painel.hidden)); });
    painel.addEventListener('click', e => { if (e.target.closest('a')) fechar(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !painel.hidden) { fechar(); menu.focus(); } });
  }
  // Uma pergunta aberta por vez.
  $$('.faq-list').forEach(l => { const ds = $$('details', l); ds.forEach(d => d.addEventListener('toggle', () => { if (d.open) ds.forEach(o => { if (o !== d) o.open = false; }); })); });
  // O índice acompanha a leitura e, quando há móbile ao lado, a cena muda com o assunto.
  const itens = $$('.indice a[href^="#"]').map(a => ({a, alvo: document.getElementById(a.hash.slice(1))})).filter(i => i.alvo), segue = $('[data-segue]');
  if (itens.length) {
    let marcado = null;
    const ler = () => { let atual = null; for (const i of itens) if (i.alvo.getBoundingClientRect().top < innerHeight * .4) atual = i; if (atual === marcado) return; marcado = atual;
      itens.forEach(i => i === atual ? i.a.setAttribute('aria-current', 'true') : i.a.removeAttribute('aria-current'));
      if (segue && atual && atual.alvo.dataset.cena) segue.dataset.comp = atual.alvo.dataset.cena; };
    addEventListener('scroll', ler, {passive: true}); ler();
  }
  // Ferramentas: a cena alterna sozinha até a pessoa escolher uma das duas.
  const palco = $('.tools-palco');
  if (palco) {
    let sobre = false;
    $$('.tool').forEach(t => { const on = () => { sobre = true; palco.dataset.comp = t.dataset.ir; }, off = () => { sobre = false; }; t.addEventListener('pointerenter', on); t.addEventListener('focus', on); t.addEventListener('pointerleave', off); t.addEventListener('blur', off); });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(() => { if (!sobre && !document.hidden) palco.dataset.comp = palco.dataset.comp === 'roda' ? 'mapa' : 'roda'; }, 6000);
  }
})();
