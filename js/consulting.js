(function () {
  'use strict';
  var form = document.getElementById('contact-form');
  if (!form) return;
  var mail = form.dataset.fallbackEmail, url = (form.dataset.endpoint || '').trim(),
    status = form.querySelector('.form-status'), btn = form.querySelector('button[type="submit"]'),
    oops = 'Something went wrong.';
  var rules = {
    name: [1, 100, 'Enter your name.'],
    email: [1, 200, 'Invalid email.'],
    company: [0, 150, 'Too long.'],
    role: [0, 100, 'Too long.'],
    message: [20, 5000, 'Use 20 to 5000 characters.']
  };
  var names = Object.keys(rules);
  var el = function (n) { return form.elements[n]; };
  var val = function (n) { return el(n).value.trim(); };
  el('started_at').value = Date.now();
  el('submission_id').value = crypto.randomUUID ? crypto.randomUUID() :
    Math.random().toString(16).slice(2) + Date.now();
  function say(text, cls) {
    status.textContent = text;
    status.className = 'form-status ' + (cls || '');
  }
  function check(n) {
    var r = rules[n], v = val(n), ok = v.length >= r[0] && v.length <= r[1];
    if (ok && n === 'email') ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    if (ok) el(n).removeAttribute('aria-invalid'); else el(n).setAttribute('aria-invalid', 'true');
    document.getElementById(n + '-error').textContent = ok ? '' : r[2];
    return ok;
  }
  names.forEach(function (n) {
    el(n).addEventListener('blur', function () {
      if (el(n).getAttribute('aria-invalid')) check(n);
    });
  });
  function success(soft) {
    var d = document, box = d.createElement('div'), h = d.createElement('h3'), p = d.createElement('p');
    box.className = 'form-success';
    box.tabIndex = -1;
    h.textContent = 'Thanks, ' + val('name').split(/\s+/)[0] + '.';
    p.textContent = "I'll reply within one business day." +
      (soft ? " If you don't hear back by then, email me directly." : '');
    box.append(h, p);
    form.replaceWith(box);
    box.focus();
  }
  function mailto() {
    var body = 'Name,Email,Company,Role,Timeline,Budget'.split(',').map(function (k) {
      return k + ': ' + val(k.toLowerCase());
    }).concat('', val('message'));
    var head = 'mailto:' + mail + '?subject=' + encodeURIComponent('Consulting inquiry from ' + val('name')) + '&body=';
    body = encodeURIComponent(body.join('\n')).slice(0, 1800 - head.length);
    location.href = head + body.replace(/%[0-9A-F]?$/i, '');
    say("Your email app should open with your message. If it doesn't, write to " + mail + '.', 'is-success');
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = names.filter(function (n) { return !check(n); })[0];
    if (bad) return el(bad).focus();
    if (val('website')) return success(false);
    if (!url || url.includes('__APPS_SCRIPT_URL__')) return mailto();
    var label = btn.textContent, data = new URLSearchParams(new FormData(form)),
      ctrl = new AbortController(), timer = setTimeout(function () { ctrl.abort(); }, 15e3);
    var send = function (o) {
      return fetch(url, Object.assign({ method: 'POST', body: data, redirect: 'follow' }, o));
    };
    var fail = function (msg) {
      clearTimeout(timer);
      say(msg + ' You can also email me at ' + mail + '.', 'is-error');
      btn.disabled = false;
      btn.textContent = label;
      btn.removeAttribute('aria-busy');
    };
    data.set('ajax', '1');
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    btn.textContent = 'Sending…';
    say('');
    send({ signal: ctrl.signal }).then(function (res) {
      if (!res.ok) throw 0;
      return res.json().catch(function () {});
    }).then(function (j) {
      if (j && j.ok) { clearTimeout(timer); success(false); }
      else fail((j && j.error) || oops);
    }, function (err) {
      if (err.name === 'AbortError') return fail('This is taking too long.');
      if (!(err instanceof TypeError)) return fail(oops);
      send({ mode: 'no-cors' }).then(function () {
        clearTimeout(timer); success(true);
      }, function () { fail('Send failed.'); });
    });
  });
})();
