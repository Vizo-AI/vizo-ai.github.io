/* Site behaviour, dependency-free, loaded with `defer`: `.js` class, nav toggle,
 * video facades (plain links without JS), email copy, metric count-up. */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggle.addEventListener('click', function () {
      setOpen(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 ||
        e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var facade = e.target.closest('.video-facade[data-video-id]');
    if (!facade) return;
    var id = facade.getAttribute('data-video-id');
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return;
    e.preventDefault();

    var frame = document.createElement('div');
    frame.className = 'video-frame';
    var iframe = document.createElement('iframe');
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
    iframe.title = facade.getAttribute('aria-label') || 'YouTube video';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.appendChild(iframe);
    facade.replaceWith(frame);
    iframe.focus();
  });

  var lk = document.querySelector('a.email-copy[data-copy]');
  if (lk && navigator.clipboard && window.isSecureContext) {
    var row = lk.closest('.email-row'),
        st = row && row.querySelector('.copy-status'), tm;
    lk.classList.add('can-copy');
    lk.addEventListener('click', function (e) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      var done = function (ok) {
        if (!ok) { location.href = lk.href; }
        if (st) st.textContent = ok ? 'Email address copied' : 'Copy failed';
        if (ok && row) row.classList.add('is-copied');
        clearTimeout(tm);
        tm = setTimeout(function () {
          if (row) row.classList.remove('is-copied');
          if (st) st.textContent = '';
        }, ok ? 1800 : 5000);
      };
      navigator.clipboard.writeText(lk.getAttribute('data-copy')).then(
        function () { done(true); }, function () { done(false); });
    });
  }

  var ms = document.querySelectorAll('.metric-value[data-count]');
  if (ms.length && 'IntersectionObserver' in window && window.matchMedia &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var run = function (el) {
      var o = el.textContent, raw = el.getAttribute('data-count'),
          at = o.indexOf(raw), n = parseFloat(raw), t0;
      if (at < 0 || isNaN(n)) return;
      var pre = o.slice(0, at), post = o.slice(at + raw.length),
          d = raw.indexOf('.'), dec = d < 0 ? 0 : raw.length - d - 1;
      var show = function (v) { el.textContent = pre + v.toFixed(dec) + post; };
      var step = function (now) {
        if (t0 === undefined) t0 = now;
        var p = Math.min((now - t0) / 1200, 1);
        if (p < 1) {
          show(n * (1 - Math.pow(1 - p, 3)));
          requestAnimationFrame(step);
        } else {
          el.textContent = o;
        }
      };
      show(0);
      requestAnimationFrame(step);
    };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); run(e.target); }
      });
    }, { threshold: 0.5 });
    [].forEach.call(ms, function (el) { io.observe(el); });
  }
})();
