(() => {
 'use strict';
 const button=document.querySelector('.menu-toggle'),menu=document.querySelector('.menu-panel');
 const close=()=>{if(!menu||!button)return;menu.hidden=true;button.setAttribute('aria-expanded','false');button.setAttribute('aria-label','Abrir menu')};
 button?.addEventListener('click',()=>{const open=menu.hidden;menu.hidden=!open;button.setAttribute('aria-expanded',String(open));button.setAttribute('aria-label',open?'Fechar menu':'Abrir menu')});
 menu?.addEventListener('click',event=>{if(event.target.closest('a'))close()});
 document.addEventListener('click',event=>{if(!event.target.closest('.header'))close()});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu&&!menu.hidden){close();button.focus()}});
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 if('IntersectionObserver' in window && !motion.matches){
  const nodes=document.querySelectorAll('[data-enter]');
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('entered');observer.unobserve(entry.target)}})},{threshold:.08,rootMargin:'0px 0px -20px 0px'});
  document.documentElement.classList.add('motion-ready');nodes.forEach(node=>observer.observe(node));
 }
 const stage=document.querySelector('[data-wood-scene]');
 if(stage){
  const activate=()=>import('/assets/js/essenes-home-wood-v1.js').catch(()=>{stage.classList.add('static-scene');const hint=document.querySelector('.wood-hint');if(hint)hint.hidden=true});
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){observer.disconnect();activate()}},{rootMargin:'300px'});observer.observe(stage)}else activate();
 }
 document.querySelectorAll('.situations details').forEach(details=>details.addEventListener('toggle',()=>{if(details.open)document.querySelectorAll('.situations details').forEach(other=>{if(other!==details)other.open=false})}));
})();
