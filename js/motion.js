/* Scroll choreography shared by the resume and consulting pages (GSAP + ScrollTrigger).
 * Progressive enhancement: without GSAP, or with reduced motion requested, nothing
 * here runs and the page stays fully static and readable. Hooks:
 *   [data-m-hero="TEXT"]  hero gets a giant outlined marquee and collapses into a line on exit
 *   [data-m-intro]        heading whose words rise in on load
 *   .section-title        outlined, then fills with ink as it scrolls in
 *   [data-m="words"]      statement whose words light up one by one (pinned briefly on desktop)
 *   [data-m="wipe"]       wipes open from the bottom when it enters
 *   [data-chapter="..."]  section label shown in the corner while that section is in view
 *   .timeline             progress line draws down as you read
 */
(function () {
  'use strict';

  var gsap = window.gsap;
  var ST = window.ScrollTrigger;
  if (!gsap || !ST) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ST);
  document.documentElement.classList.add('motion');

  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  // Wrap each word in a mask span; returns the inner spans. Keeps child elements intact.
  function splitWords(el) {
    var out = [];
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 1) { walk(child); return; }
        if (child.nodeType !== 3 || !child.nodeValue.trim()) return;
        var frag = document.createDocumentFragment();
        child.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var mask = document.createElement('span');
          var word = document.createElement('span');
          mask.className = 'm-w';
          word.className = 'm-wi';
          word.textContent = part;
          mask.appendChild(word);
          frag.appendChild(mask);
          out.push(word);
        });
        child.parentNode.replaceChild(frag, child);
      });
    })(el);
    return out;
  }

  // 1. Hero: words rise in, giant marquee drifts, hero collapses into a line on exit.
  $$('[data-m-intro]').forEach(function (h) {
    gsap.from(splitWords(h), { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.05, delay: 0.1 });
  });

  $$('[data-m-hero]').forEach(function (hero) {
    var mq = document.createElement('div');
    var track = document.createElement('span');
    mq.className = 'm-marquee';
    mq.setAttribute('aria-hidden', 'true');
    track.textContent = new Array(5).join(hero.getAttribute('data-m-hero') + ' · ');
    mq.appendChild(track);
    hero.insertBefore(mq, hero.firstChild);

    gsap.fromTo(track, { xPercent: 0 }, {
      xPercent: -30, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 }
    });
    // Pinned without extra spacing: the next sections slide over it while it collapses.
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, pin: true, pinSpacing: false } })
      .to(hero, { clipPath: 'inset(48% 0% 48% 0%)', '--m-line': 1, ease: 'power1.in' }, 0)
      .to(hero.querySelector('.container'), { scale: 0.94, opacity: 0.2, ease: 'none' }, 0);
  });

  // 2. Section titles: outline fills with ink as it scrolls in.
  $$('.section-title').forEach(function (t) {
    gsap.fromTo(t, { '--fill': '0%' }, {
      '--fill': '100%', ease: 'none',
      scrollTrigger: { trigger: t, start: 'top 92%', end: 'top 55%', scrub: 0.5 }
    });
  });

  // 3. Statements: words light up in reading order; pinned briefly on wide screens.
  var mm = gsap.matchMedia();
  $$('[data-m="words"]').forEach(function (p) {
    var words = splitWords(p);
    mm.add({ wide: '(min-width: 960px)', narrow: '(max-width: 959.98px)' }, function (ctx) {
      var wide = ctx.conditions.wide;
      gsap.fromTo(words, { opacity: 0.14 }, {
        opacity: 1, ease: 'none', stagger: 0.1,
        scrollTrigger: wide
          ? { trigger: p, start: 'center 55%', end: '+=70%', scrub: 0.5, pin: p.closest('section'), anticipatePin: 1 }
          : { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: 0.5 }
      });
    });
  });

  // 4. Wipe reveals. clip-path is cleared afterwards so shadows and rings come back.
  $$('[data-m="wipe"]').forEach(function (el) {
    gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.out', clearProps: 'clipPath',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  });

  // 5. Chapter label in the corner.
  var secs = $$('[data-chapter]');
  if (secs.length) {
    var label = document.createElement('div');
    label.className = 'm-chapter';
    label.setAttribute('aria-hidden', 'true');
    document.body.appendChild(label);
    secs.forEach(function (s) {
      var text = s.getAttribute('data-chapter');
      ST.create({
        trigger: s, start: 'top 50%', end: 'bottom 50%',
        onToggle: function (self) {
          if (self.isActive) {
            label.textContent = text;
            label.dataset.cur = text;
            gsap.fromTo(label, { yPercent: 80, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: 'power3.out', overwrite: true });
          } else if (label.dataset.cur === text) {
            gsap.to(label, { autoAlpha: 0, duration: 0.25, overwrite: true });
          }
        }
      });
    });
  }

  // 6. Timeline progress line.
  $$('.timeline').forEach(function (tl) {
    gsap.fromTo(tl, { '--m-prog': 0 }, {
      '--m-prog': 1, ease: 'none',
      scrollTrigger: { trigger: tl, start: 'top 70%', end: 'bottom 60%', scrub: 0.4 }
    });
  });

  // Web fonts change line heights; re-measure once they are in.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ST.refresh(); });
})();
