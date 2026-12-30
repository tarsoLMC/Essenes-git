(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const menu = $('.menu'), painel = $('#menu-cel');
  const fechar = () => { painel.hidden = true; menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => { painel.hidden = !painel.hidden; menu.setAttribute('aria-expanded', String(!painel.hidden)); });
  painel.addEventListener('click', e => { if (e.target.closest('a')) fechar(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !painel.hidden) { fechar(); menu.focus(); } });
  const cenas = $('[data-cenas]');
  $$('details[data-ir]').forEach(d => d.addEventListener('toggle', () => { if (!d.open) return; cenas.dataset.comp = d.dataset.ir; $$('details[data-ir]').forEach(o => { if (o !== d) o.open = false; }); }));
  const antes = $('.antes'), palco = $('[data-passos]'), passos = palco.dataset.passos.split(' '), botoes = $$('.conceitos button');
  const tools = $('.tools-palco'), grade = $('.tools-grade'); let sobre = false;
  const mostrar = i => { palco.dataset.comp = passos[i]; botoes.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); };
  const rolar = () => {
    const r = antes.getBoundingClientRect(), p = Math.min(.999, Math.max(0, -r.top / (r.height - innerHeight))); mostrar(Math.floor(p * 3));
    if (!sobre) { const g = grade.getBoundingClientRect(); tools.dataset.comp = g.top + g.height / 2 < innerHeight * .42 ? 'mapa' : 'roda'; }
  };
  addEventListener('scroll', rolar, {passive: true}); rolar();
  botoes.forEach((b, i) => b.addEventListener('click', () => { const t = antes.offsetTop + (antes.offsetHeight - innerHeight) * (i + .5) / 3; scrollTo({top: t}); }));
  $$('.tool').forEach(t => { const on = () => { sobre = true; tools.dataset.comp = t.dataset.ir; }, off = () => { sobre = false; }; t.addEventListener('pointerenter', on); t.addEventListener('focus', on); t.addEventListener('pointerleave', off); t.addEventListener('blur', off); });
})();
