/* O vídeo só é baixado quando a pessoa toca para assistir. */
(() => {
  'use strict';
  const v = document.querySelector('.filme video'), b = document.querySelector('.filme-play');
  if (!v || !b) return;
  v.controls = false; b.hidden = false;
  b.addEventListener('click', () => {
    b.hidden = true; v.controls = true; v.focus();
    const p = v.play(); if (p) p.catch(() => {});
  });
  v.addEventListener('ended', () => { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); v.controls = false; v.load(); b.hidden = false; });
  if ('IntersectionObserver' in window) new IntersectionObserver(e => { if (!e[e.length - 1].isIntersecting && !v.paused && !document.pictureInPictureElement) v.pause(); }).observe(v);
})();
