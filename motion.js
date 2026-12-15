'use strict';
(() => {
  const bar = document.querySelector('.reading-progress');
  if (!bar || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let frame = 0;
  const paint = () => {
    const available = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (available > 0 ? Math.min(1, Math.max(0, window.scrollY / available)) : 0) + ')';
    frame = 0;
  };
  const queue = () => { if (!frame) frame = window.requestAnimationFrame(paint); };
  bar.classList.add('active');
  window.addEventListener('scroll', queue, {passive: true});
  window.addEventListener('resize', queue);
  queue();
})();
