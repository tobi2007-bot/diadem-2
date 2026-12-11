/* chat-widget.js — customer ↔ staff chat for the public website.
   • Only appears when Google sign-in is set up (the chat is saved against the
     customer's verified Google email, so they never lose the conversation).
   • Needs google-signin.js (loaded before this file). */
(function () {
  'use strict';
  if (!window.DPLAuth) return;

  var open = false, lastId = 0, pollTimer = null, unreadTimer = null, sending = false;
  var el = {};

  // ── styles ──
  var css = document.createElement('style');
  css.textContent = [
    '#dpl-chat-launch{position:fixed;right:24px;bottom:96px;z-index:1450;display:flex;align-items:center;gap:8px;border:0;cursor:pointer;',
    'padding:0 20px 0 16px;height:54px;border-radius:999px;background:linear-gradient(135deg,#1537C8,#0A1B5C);color:#fff;font:700 14px/1 inherit;font-family:inherit;box-shadow:0 12px 32px rgba(10,27,92,.4);transition:transform .2s}',
    '#dpl-chat-launch:hover{transform:translateY(-3px)}',
    '#dpl-chat-launch .dpl-ic{font-size:20px}',
    '#dpl-chat-launch .dpl-badge{position:absolute;top:-4px;right:-2px;min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:#E31B23;color:#fff;font-size:11px;display:none;align-items:center;justify-content:center;border:2px solid #fff}',
    '#dpl-chat-panel{position:fixed;right:24px;bottom:96px;z-index:1600;width:372px;max-width:calc(100vw - 24px);height:540px;max-height:calc(100vh - 120px);display:none;flex-direction:column;background:#fff;border-radius:22px;overflow:hidden;box-shadow:0 30px 80px rgba(11,21,54,.35);font-family:inherit}',
    '#dpl-chat-panel.open{display:flex}',
    '.dpl-ch-head{display:flex;align-items:center;gap:12px;padding:16px 18px;background:linear-gradient(135deg,#0A1B5C,#1537C8);color:#fff}',
    '.dpl-ch-head .dpl-av{width:40px;height:40px;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:20px}',
    '.dpl-ch-head b{display:block;font-size:15px;line-height:1.3}.dpl-ch-head small{display:block;opacity:.8;font-size:12px;line-height:1.3;margin-top:2px}',
    '.dpl-ch-head .dpl-x{margin-left:auto;background:rgba(255,255,255,.15);border:0;color:#fff;width:32px;height:32px;border-radius:50%;font-size:16px;cursor:pointer}',
    '.dpl-ch-body{flex:1;overflow-y:auto;padding:16px;background:#F3F6FD;display:flex;flex-direction:column;gap:10px}',
    '.dpl-msg{max-width:82%;padding:10px 13px;border-radius:16px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word;overflow-wrap:anywhere}',
    '.dpl-msg.me{align-self:flex-end;background:#1537C8;color:#fff;border-bottom-right-radius:4px}',
    '.dpl-msg.them{align-self:flex-start;background:#fff;color:#0B1536;border-bottom-left-radius:4px;box-shadow:0 2px 8px rgba(11,21,54,.06)}',
    '.dpl-msg .dpl-who{display:block;font-size:11px;font-weight:700;color:#E31B23;margin-bottom:2px}',
    '.dpl-msg .dpl-t{display:block;font-size:10px;opacity:.65;margin-top:4px;text-align:right}',
    '.dpl-note{align-self:center;text-align:center;font-size:12px;color:#5B6A94;background:#E3EBFF;padding:8px 12px;border-radius:12px;max-width:92%}',
    '.dpl-ch-foot{display:flex;gap:8px;align-items:flex-end;padding:12px;border-top:1px solid #E1E7F5;background:#fff}',
    '.dpl-ch-foot textarea{flex:1;resize:none;border:1px solid #D7DFF2;border-radius:14px;padding:10px 12px;font:14px/1.4 inherit;font-family:inherit;max-height:96px;outline:none;background:#F6F8FD}',
    '.dpl-ch-foot textarea:focus{border-color:#1537C8;background:#fff}',
    '.dpl-ch-foot button{border:0;background:#1537C8;color:#fff;width:42px;height:42px;border-radius:50%;font-size:18px;cursor:pointer;flex-shrink:0}',
    '.dpl-ch-foot button:disabled{opacity:.5;cursor:default}',
    '.dpl-ch-meta{display:flex;justify-content:space-between;align-items:center;padding:6px 14px 10px;background:#fff;font-size:11px;color:#5B6A94}',
    '.dpl-ch-meta button{background:none;border:0;color:#5B6A94;text-decoration:underline;cursor:pointer;font:inherit}',
    '.dpl-signin{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:28px;text-align:center;background:#F3F6FD}',
    '.dpl-signin h3{margin:0;font-size:19px;color:#0B1536}.dpl-signin p{margin:0;font-size:14px;color:#5B6A94;line-height:1.5}',
    '@media(max-width:768px){#dpl-chat-launch{right:14px;bottom:76px}#dpl-chat-panel{right:12px;left:12px;width:auto;bottom:72px;height:calc(100vh - 100px)}}'
  ].join('');
  document.head.appendChild(css);

  function h(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function token() { var s = DPLAuth.get(); return s && s.token; }
  function fmtTime(iso) {
    try { return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; }
  }
  function fmtDay(iso) {
    try {
      var d = new Date(iso), t = new Date();
      if (d.toDateString() === t.toDateString()) return 'Today';
      var y = new Date(); y.setDate(t.getDate() - 1);
      if (d.toDateString() === y.toDateString()) return 'Yesterday';
      return d.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return ''; }
  }

  function api(method, path, body) {
    return fetch('/api' + path, {
      method: method,
      headers: Object.assign({ 'Content-Type': 'application/json' }, token() ? { Authorization: 'Bearer ' + token() } : {}),
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401) { DPLAuth.signOut(); throw new Error(j.message || 'Please sign in again.'); }
        if (!r.ok) throw new Error(j.message || 'Something went wrong.');
        return j.data;
      });
    });
  }

  // ── build DOM ──
  function build() {
    el.launch = h('button', null); el.launch.id = 'dpl-chat-launch'; el.launch.type = 'button'; el.launch.setAttribute('aria-label', 'Chat with our staff');
    el.launch.appendChild(h('span', 'dpl-ic', '💬')); el.launch.appendChild(h('span', null, 'Chat with staff'));
    el.badge = h('span', 'dpl-badge', '0'); el.launch.appendChild(el.badge);
    el.launch.onclick = toggle;

    el.panel = h('div'); el.panel.id = 'dpl-chat-panel'; el.panel.setAttribute('role', 'dialog'); el.panel.setAttribute('aria-label', 'Chat with Diadem Pharmacy staff');
    var head = h('div', 'dpl-ch-head');
    head.appendChild(h('div', 'dpl-av', '💬'));
    var t = h('div'); t.appendChild(h('b', null, 'Chat with our staff')); t.appendChild(h('small', null, 'Diadem Pharmacy Limited · we reply as soon as we can'));
    head.appendChild(t);
    var x = h('button', 'dpl-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close chat'); x.onclick = toggle; head.appendChild(x);
    el.content = h('div'); el.content.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0';
    el.panel.appendChild(head); el.panel.appendChild(el.content);
    document.body.appendChild(el.launch); document.body.appendChild(el.panel);
  }

  function showSignedOut() {
    el.content.innerHTML = '';
    var box = h('div', 'dpl-signin');
    box.appendChild(h('div', null, '💬')); box.firstChild.style.fontSize = '40px';
    box.appendChild(h('h3', null, 'Sign in to start chatting'));
    box.appendChild(h('p', null, 'Sign in with Google so we can save your conversation. You can leave and come back anytime and your chat will still be here.'));
    var btn = h('div'); box.appendChild(btn);
    box.appendChild(h('p', null, 'We only use your name and email to identify your chat.')); box.lastChild.style.fontSize = '12px';
    el.content.appendChild(box);
    DPLAuth.renderButton(btn, { width: 260 });
  }

  function showChat() {
    el.content.innerHTML = '';
    el.body = h('div', 'dpl-ch-body');
    var foot = h('div', 'dpl-ch-foot');
    el.input = h('textarea'); el.input.rows = 1; el.input.maxLength = 1000; el.input.placeholder = 'Type your message…';
    el.send = h('button', null, '➤'); el.send.type = 'button'; el.send.setAttribute('aria-label', 'Send');
    el.send.onclick = send;
    el.input.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } };
    el.input.oninput = function () { el.input.style.height = 'auto'; el.input.style.height = Math.min(el.input.scrollHeight, 96) + 'px'; };
    foot.appendChild(el.input); foot.appendChild(el.send);
    var meta = h('div', 'dpl-ch-meta');
    var u = DPLAuth.get().user;
    meta.appendChild(h('span', null, 'Signed in as ' + u.email));
    var so = h('button', null, 'Sign out'); so.type = 'button'; so.onclick = function () { DPLAuth.signOut(); }; meta.appendChild(so);
    el.content.appendChild(el.body); el.content.appendChild(foot); el.content.appendChild(meta);
    lastId = 0;
    var first = (u.givenName || u.name || '').split(' ')[0];
    el.body.appendChild(h('div', 'dpl-note', 'Hello' + (first ? ' ' + first : '') + '! 👋 Send us a message and a member of our staff will reply here. Your chat is saved, so you can come back to it anytime.'));
    load(false).then(function () { setTimeout(function () { el.input.focus(); }, 50); });
  }

  var lastDay = '';
  function addMessage(m) {
    if (m.id <= lastId) return;
    lastId = m.id;
    var day = fmtDay(m.createdAt);
    if (day !== lastDay) { lastDay = day; el.body.appendChild(h('div', 'dpl-note', day)); }
    var b = h('div', 'dpl-msg ' + (m.sender === 'customer' ? 'me' : 'them'));
    if (m.sender === 'staff') b.appendChild(h('span', 'dpl-who', m.staffName || 'Diadem Staff'));
    b.appendChild(document.createTextNode(m.body));
    b.appendChild(h('span', 'dpl-t', fmtTime(m.createdAt)));
    el.body.appendChild(b);
  }
  function scrollDown() { el.body.scrollTop = el.body.scrollHeight; }

  function load(isPoll) {
    return api('GET', '/chat/me' + (lastId ? '?after=' + lastId : '')).then(function (d) {
      var stick = el.body.scrollHeight - el.body.scrollTop - el.body.clientHeight < 80;
      var before = lastId;
      d.messages.forEach(addMessage);
      if (lastId !== before && (stick || !isPoll)) scrollDown();
      setBadge(0);
    }).catch(function () {});
  }

  function send() {
    var text = el.input.value.trim();
    if (!text || sending) return;
    sending = true; el.send.disabled = true;
    api('POST', '/chat/messages', { body: text }).then(function (m) {
      el.input.value = ''; el.input.style.height = 'auto';
      addMessage(m); scrollDown();
    }).catch(function (e) {
      var n = h('div', 'dpl-note', '⚠️ ' + e.message); el.body.appendChild(n); scrollDown();
      setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 5000);
    }).then(function () { sending = false; el.send.disabled = false; el.input.focus(); });
  }

  function setBadge(n) {
    el.badge.textContent = n > 9 ? '9+' : String(n);
    el.badge.style.display = n > 0 ? 'flex' : 'none';
  }

  function startPolling() {
    stopPolling();
    pollTimer = setInterval(function () { if (open && DPLAuth.get()) load(true); }, 4000);
  }
  function stopPolling() { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } }

  // while closed: check for unread staff replies now and then
  function startUnreadWatch() {
    if (unreadTimer) return;
    var check = function () {
      if (open || !DPLAuth.get() || document.hidden) return;
      api('GET', '/chat/unread').then(function (d) { setBadge(d.unread || 0); }).catch(function () {});
    };
    check(); unreadTimer = setInterval(check, 25000);
  }

  function refreshView() {
    if (!open) return;
    if (DPLAuth.get()) { showChat(); startPolling(); } else { stopPolling(); showSignedOut(); }
  }
  function toggle() {
    open = !open;
    el.panel.classList.toggle('open', open);
    el.launch.style.display = open ? 'none' : 'flex';
    if (open) { setBadge(0); lastDay = ''; refreshView(); } else { stopPolling(); }
  }

  DPLAuth.whenReady(function () {
    build();
    DPLAuth.onChange(function () { lastDay = ''; setBadge(0); refreshView(); if (DPLAuth.get()) startUnreadWatch(); });
    if (DPLAuth.get()) startUnreadWatch();
  });
})();
