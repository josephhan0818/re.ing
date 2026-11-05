// Keep the work gallery independent of other homepage widgets.
(() => {
  const element = document.getElementById('heroWorks');
  if (!element || !window.bootstrap) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const gallery = new bootstrap.Carousel(element, { interval: 5500, ride: false, pause: false, touch: true, keyboard: true });
  const button = document.getElementById('hero-playback');
  let paused = reducedMotion.matches;
  let hovering = false;
  const sync = () => {
    button.textContent = paused ? '▶' : 'Ⅱ';
    button.setAttribute('aria-pressed', String(paused));
    button.setAttribute('aria-label', paused ? '播放輪播 / Play slideshow' : '暫停輪播 / Pause slideshow');
    if (paused || hovering || element.contains(document.activeElement) || document.hidden) gallery.pause();
    else gallery.cycle();
  };
  button.addEventListener('click', () => { paused = !paused; sync(); });
  element.addEventListener('mouseenter', () => { hovering = true; sync(); });
  element.addEventListener('mouseleave', () => { hovering = false; sync(); });
  element.addEventListener('focusin', sync);
  element.addEventListener('focusout', () => setTimeout(sync, 0));
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', () => { paused = reducedMotion.matches; sync(); });
  sync();
})();
