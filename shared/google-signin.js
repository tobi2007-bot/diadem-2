/* google-signin.js — "Sign in with Google" for website visitors.
   • Appears in the header only when the server has a GOOGLE_CLIENT_ID.
   • Signed-in visitors get their name/email pre-filled on the request,
     careers and review forms. Nothing about them is stored on the server.
   • Staff sign in separately, from the admin portal. */
(function () {
  'use strict';
  var KEY = 'dpl_customer';
  var cfgId = null, state = null, ready = false;
  var readyFns = [], changeFns = [];

  // Small API used by chat-widget.js
  window.DPLAuth = {
    get: function () { return state; },
    onChange: function (fn) { changeFns.push(fn); },
    whenReady: function (fn) { ready ? fn() : readyFns.push(fn); },
    renderButton: function (el, opts) {
      if (window.google && google.accounts && google.accounts.id) {
        google.accounts.id.renderButton(el, Object.assign({ theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill' }, opts || {}));
      }
    },
    signOut: function () { signOut(); }
  };
  function changed() { changeFns.forEach(function (f) { try { f(state); } catch (e) {} }); }

  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (o && o.user && o.exp > Date.now()) return o;
    } catch (e) {}
    try { localStorage.removeItem(KEY); } catch (e) {}
    return null;
  }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }

  // ── styles ──
  var css = document.createElement('style');
  css.textContent =
    '.dpl-auth{display:flex;align-items:center;gap:8px;min-height:36px}' +
    '.dpl-auth .dpl-me{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;color:var(--navy-deep,#0B1536)}' +
    '.dpl-auth img{width:30px;height:30px;border-radius:50%;object-fit:cover;border:2px solid #E3EBFF}' +
    '.dpl-auth .dpl-ini{width:30px;height:30px;border-radius:50%;background:#1537C8;color:#fff;display:grid;place-items:center;font-size:12px;font-weight:700}' +
    '.dpl-auth button.dpl-out{background:none;border:0;color:#5B6A94;font:inherit;font-size:12px;text-decoration:underline;cursor:pointer;padding:0}' +
    '.dpl-auth-m{padding:14px 18px;display:flex;justify-content:flex-start}' +
    '@media(max-width:1100px){.nav-right .dpl-auth{display:none}}';
  document.head.appendChild(css);

  // ── pre-fill the forms that exist on this page ──
  function prefill() {
    if (!state) return;
    var u = state.user, full = u.name || '';
    var map = {
      'fname': u.givenName || full.split(' ')[0] || '',
      'lname': u.familyName || full.split(' ').slice(1).join(' ') || '',
      'email': u.email,
      'cv-name': full, 'cv-email': u.email,
      'r-name': full, 'r-contact': u.email
    };
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el && !el.value && map[id]) el.value = map[id];
    });
  }

  // ── header widget ──
  function renderInto(box) {
    box.innerHTML = '';
    if (state) {
      var u = state.user, first = (u.givenName || u.name || u.email).split(' ')[0];
      var me = document.createElement('div'); me.className = 'dpl-me';
      if (u.picture) {
        var im = document.createElement('img'); im.src = u.picture; im.alt = ''; im.referrerPolicy = 'no-referrer'; me.appendChild(im);
      } else {
        var ini = document.createElement('span'); ini.className = 'dpl-ini'; ini.textContent = first.charAt(0).toUpperCase(); me.appendChild(ini);
      }
      var t = document.createElement('span'); t.textContent = 'Hi, ' + first; me.appendChild(t);
      var out = document.createElement('button'); out.type = 'button'; out.className = 'dpl-out'; out.textContent = 'Sign out';
      out.onclick = signOut;
      box.appendChild(me); box.appendChild(out);
    } else if (window.google && google.accounts && google.accounts.id) {
      google.accounts.id.renderButton(box, { theme: 'outline', size: 'medium', text: 'signin', shape: 'pill' });
    }
  }
  function renderAll() {
    document.querySelectorAll('[data-dpl-auth]').forEach(renderInto);
  }
  function mount() {
    var right = document.querySelector('.nav-right');
    if (right && !right.querySelector('[data-dpl-auth]')) {
      var d = document.createElement('div'); d.className = 'dpl-auth'; d.setAttribute('data-dpl-auth', '1');
      right.insertBefore(d, right.querySelector('.nav-cta') || right.firstChild);
    }
    var mm = document.querySelector('.mobile-menu');
    if (mm && !mm.querySelector('[data-dpl-auth]')) {
      var m = document.createElement('div'); m.className = 'dpl-auth dpl-auth-m'; m.setAttribute('data-dpl-auth', '1');
      mm.appendChild(m);
    }
  }

  function signOut() {
    state = null; clear();
    try { google.accounts.id.disableAutoSelect(); } catch (e) {}
    renderAll(); changed();
  }

  function onCredential(resp) {
    fetch('/api/auth/google', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential: resp.credential, mode: 'customer' })
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.message); return j.data; }); })
      .then(function (d) {
        state = { user: d.user, token: d.token, exp: Date.now() + 30 * 864e5 };
        save(state); renderAll(); prefill(); changed();
      })
      .catch(function (e) { alert(e.message || 'Google sign-in failed. Please try again.'); });
  }

  function start() {
    state = load();
    fetch('/api/auth/google-config').then(function (r) { return r.json(); }).then(function (j) {
      cfgId = j && j.data && j.data.clientId;
      if (!cfgId) return;                       // not set up → show nothing
      var s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = function () {
        google.accounts.id.initialize({ client_id: cfgId, callback: onCredential });
        mount(); renderAll(); prefill();
        ready = true; readyFns.splice(0).forEach(function (f) { try { f(); } catch (e) {} });
      };
      document.head.appendChild(s);
    }).catch(function () {});
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
