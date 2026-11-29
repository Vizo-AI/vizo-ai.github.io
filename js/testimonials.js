/* Testimonial row: three cards visible on desktop, auto-advances one card every 5 s,
 * loops back to the first, and always starts at the first card on a fresh page load.
 * Pauses on hover, keyboard focus, touch, when off-screen or the tab is hidden, and
 * via the pause button. Reduced-motion users start paused. Without JS it is a plain
 * sideways-scrolling row. */
(function () {
  'use strict';

  var root = document.querySelector('.t-carousel');
  if (!root) return;
  var track = root.querySelector('.t-track');
  var cards = Array.prototype.slice.call(track.children);
  var count = root.querySelector('.t-count');
  var pauseBtn = root.querySelector('.t-pause');
  var DELAY = 5000;
  var timer = null;
  var userPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hovering = false, focused = false, visible = false, cooldown = 0;

  root.classList.add('is-enhanced');

  function step() { return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth; }
  function index() { return Math.round(track.scrollLeft / step()); }
  function perView() { return Math.max(1, Math.round(track.clientWidth / step())); }
  function atEnd() { return track.scrollLeft + track.clientWidth >= track.scrollWidth - 4; }

  function go(i, instant) {
    var max = cards.length - perView();
    if (i > max) i = 0;
    if (i < 0) i = max;
    track.scrollTo({ left: i * step(), behavior: instant ? 'auto' : 'smooth' });
  }

  function updateCount() {
    var first = index() + 1;
    var last = Math.min(cards.length, first + perView() - 1);
    count.textContent = (first === last ? first : first + '–' + last) + ' of ' + cards.length;
  }

  function running() { return !userPaused && !hovering && !focused && visible && !document.hidden; }
  function tick() {
    if (!running() || Date.now() < cooldown) return;
    if (atEnd()) go(0); else go(index() + 1);
  }
  function sync() {
    clearInterval(timer);
    timer = running() ? setInterval(tick, DELAY) : null;
    root.classList.toggle('is-paused', userPaused);
    pauseBtn.setAttribute('aria-label', userPaused ? 'Start automatic scrolling' : 'Pause automatic scrolling');
    pauseBtn.setAttribute('aria-pressed', userPaused ? 'true' : 'false');
  }

  root.querySelector('.t-prev').addEventListener('click', function () { cooldown = Date.now() + DELAY; go(index() - 1); });
  root.querySelector('.t-next').addEventListener('click', function () { cooldown = Date.now() + DELAY; go(index() + 1); });
  pauseBtn.addEventListener('click', function () { userPaused = !userPaused; sync(); });

  root.addEventListener('mouseenter', function () { hovering = true; sync(); });
  root.addEventListener('mouseleave', function () { hovering = false; sync(); });
  track.addEventListener('focusin', function () { focused = true; sync(); });
  track.addEventListener('focusout', function () { focused = false; sync(); });
  track.addEventListener('pointerdown', function () { cooldown = Date.now() + 2 * DELAY; });
  track.addEventListener('wheel', function () { cooldown = Date.now() + 2 * DELAY; }, { passive: true });
  document.addEventListener('visibilitychange', sync);

  var raf = 0;
  track.addEventListener('scroll', function () {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(updateCount);
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      sync();
    }, { threshold: 0.3 }).observe(track);
  } else {
    visible = true;
  }

  // Always begin at the first card, including back/forward cache restores.
  function reset() { go(0, true); updateCount(); }
  reset();
  window.addEventListener('pageshow', reset);
  window.addEventListener('resize', updateCount);
  sync();
})();
