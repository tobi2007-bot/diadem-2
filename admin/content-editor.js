/* Admin → "Website Content" editor
   Every editable piece of the public website is described in SECTIONS below.
   Values you save are stored on the server and override the built-in defaults
   in shared/site-config.js on every public page. */
(function () {
  var DEFAULTS = window.SITE_DEFAULTS || {};
  var saved = {};          // overrides currently stored on the server
  var draft = {};          // working copy shown in the forms
  var loaded = false;

  var PAGE_LINKS = [
    ['../schedule-a-visit/schedule-a-visit.html', 'Pharmacist consultation page'],
    ['../supermarket/supermarket.html', 'Supermarket page'],
    ['../media/media.html', 'Media / news page'],
    ['../careers/careers.html', 'Careers page'],
    ['../leave-a-review/leave-a-review.html', 'Leave a review page'],
    ['#about', 'Home: About section'], ['#range', 'Home: Product range'], ['#services', 'Home: Services'],
    ['#team', 'Home: Our team'], ['#tips', 'Home: Health tips'], ['#visit', 'Home: Contact & store']
  ];

  /* ---------- schema ---------- */
  function head(p, hasSub) {
    var f = [{ k: p + '.label', t: 'text', l: 'Small label (above the heading)' }, { k: p + '.title', t: 'text', l: 'Heading', hint: 'Put *stars* around words to highlight them in red, e.g. Our *product range*' }];
    if (hasSub !== false) f.push({ k: p + '.sub', t: 'textarea', l: 'Short description', rows: 2 });
    return f;
  }
  var iconTitleText = [{ k: 'icon', t: 'emoji', l: 'Icon (emoji)' }, { k: 'title', t: 'text', l: 'Title' }, { k: 'text', t: 'textarea', l: 'Description', rows: 2 }];
  var SECTIONS = [
    { id: 'general', icon: '📞', title: 'Contact & Business Details', desc: 'Phone, WhatsApp, email, address, opening hours, social links and the footer blurb. Used across every page.',
      keys: ['name', 'phone', 'phoneTel', 'whatsapp', 'email', 'addressLine1', 'addressLine2', 'mapQuery', 'hours', 'facebook', 'facebook2', 'instagram', 'instagram2', 'tiktok', 'footerAbout'],
      fields: [
        { k: 'name', t: 'text', l: 'Business name' },
        { k: 'phone', t: 'text', l: 'Phone number (as shown on the site)' },
        { k: 'phoneTel', t: 'text', l: 'Phone number for tap-to-call', hint: 'Digits only with country code, e.g. +2348012345678' },
        { k: 'whatsapp', t: 'text', l: 'WhatsApp number', hint: 'Country code + number, no + or spaces, e.g. 2348012345678' },
        { k: 'email', t: 'text', l: 'Email address' },
        { k: 'addressLine1', t: 'text', l: 'Address line 1' }, { k: 'addressLine2', t: 'text', l: 'Address line 2 (area, city, state)' },
        { k: 'mapQuery', t: 'text', l: 'Map location', hint: 'Type the address or place name exactly as you would search it on Google Maps' },
        { k: 'hours', t: 'text', l: 'Pharmacy opening hours' },
        { k: 'facebook', t: 'text', l: 'Facebook link (Mart)', hint: 'Full link, e.g. https://facebook.com/yourpage' },
        { k: 'facebook2', t: 'text', l: 'Facebook link (Pharmacy)' },
        { k: 'instagram', t: 'text', l: 'Instagram link' }, { k: 'instagram2', t: 'text', l: 'Instagram link (Omoowo)' },
        { k: 'tiktok', t: 'text', l: 'TikTok link' },
        { k: 'footerAbout', t: 'textarea', l: 'Footer description', rows: 3 }] },
    { id: 'hero', icon: '🏠', title: 'Home Page Banner (Hero)', desc: 'The big blue banner at the top of the home page, its background photos and the two tiles beside it.',
      keys: ['hero'],
      fields: [
        { k: 'hero.tag', t: 'text', l: 'Small tag above the heading' },
        { k: 'hero.title', t: 'text', l: 'Main heading', hint: 'Put *stars* around words to highlight them, e.g. Genuine medicines, *caring advice.*' },
        { k: 'hero.text', t: 'textarea', l: 'Paragraph', rows: 3 },
        { k: 'hero.btn1Text', t: 'text', l: 'Red button – text' }, { k: 'hero.btn1Link', t: 'link', l: 'Red button – goes to' },
        { k: 'hero.btn2Text', t: 'text', l: 'White button – text' }, { k: 'hero.btn2Link', t: 'link', l: 'White button – goes to' },
        { k: 'hero.images', t: 'images', l: 'Background photos', hint: 'Best size about 1600 × 900. One photo stays still; several fade between each other. Leave empty for the plain blue banner.' },
        { k: 'hero.tile1.label', t: 'text', l: 'Tile 1 (white) – small label' }, { k: 'hero.tile1.title', t: 'text', l: 'Tile 1 – heading' },
        { k: 'hero.tile1.linkText', t: 'text', l: 'Tile 1 – link text' }, { k: 'hero.tile1.link', t: 'link', l: 'Tile 1 – goes to' }, { k: 'hero.tile1.emoji', t: 'emoji', l: 'Tile 1 – icon (emoji)' },
        { k: 'hero.tile2.label', t: 'text', l: 'Tile 2 (red) – small label' }, { k: 'hero.tile2.title', t: 'text', l: 'Tile 2 – heading' },
        { k: 'hero.tile2.linkText', t: 'text', l: 'Tile 2 – link text' }, { k: 'hero.tile2.link', t: 'link', l: 'Tile 2 – goes to' }, { k: 'hero.tile2.emoji', t: 'emoji', l: 'Tile 2 – icon (emoji)' }] },
    { id: 'trust', icon: '🛡️', title: 'Trust Bar', desc: 'The four short points in the white bar under the banner.', keys: ['trust'],
      fields: [{ k: 'trust', t: 'items', l: 'Points', item: [{ k: 'icon', t: 'emoji', l: 'Icon' }, { k: 'title', t: 'text', l: 'Title' }, { k: 'text', t: 'text', l: 'Short text' }], itemName: 'point' }] },
    { id: 'about', icon: 'ℹ️', title: 'About Us / Why Choose Us', desc: 'The blue about panel and the three reasons beside it.', keys: ['about'],
      fields: [
        { k: 'about.panelTitle', t: 'text', l: 'Blue panel – heading' }, { k: 'about.panelText', t: 'textarea', l: 'Blue panel – paragraph', rows: 4 },
        { k: 'about.panelBullets', t: 'list', l: 'Blue panel – tick points', itemName: 'point' }]
        .concat(head('about')).concat([{ k: 'about.items', t: 'items', l: 'Reasons to choose you', item: iconTitleText, itemName: 'reason' }]) },
    { id: 'range', icon: '🗂️', title: 'Product Range', desc: 'What the pharmacy stocks (information only, no ordering).', keys: ['range'],
      fields: head('range').concat([{ k: 'range.items', t: 'items', l: 'Product categories', item: iconTitleText, itemName: 'category' }]) },
    { id: 'services', icon: '💊', title: 'Pharmacy Services', desc: 'The services shown on the deep-blue band.', keys: ['services'],
      fields: head('services').concat([{ k: 'services.items', t: 'items', l: 'Services', item: iconTitleText, itemName: 'service' }]) },
    { id: 'team', icon: '👥', title: 'Our Team – Heading', desc: 'Only the heading text. To add or remove people, go to Staff in the left menu.', keys: ['team'], fields: head('team') },
    { id: 'mediaSec', icon: '🖼️', title: 'Media Section – Heading', desc: 'Heading of the news/updates strip on the home page. Add the news items themselves under Media Center.', keys: ['mediaSec'],
      fields: head('mediaSec').concat([{ k: 'mediaSec.button', t: 'text', l: 'Button text' }]) },
    { id: 'tips', icon: '🩺', title: 'Health Tips', desc: 'The three pharmacist tips.', keys: ['tips'],
      fields: head('tips').concat([{ k: 'tips.items', t: 'items', l: 'Tips', item: [{ k: 'title', t: 'text', l: 'Title' }, { k: 'text', t: 'textarea', l: 'Text', rows: 2 }], itemName: 'tip' }, { k: 'tips.note', t: 'text', l: 'Small note under the tips' }]) },
    { id: 'reviewsSec', icon: '⭐', title: 'Customer Reviews – Heading', desc: 'Heading text only. Approve or add reviews under Testimonials.', keys: ['reviewsSec'],
      fields: head('reviewsSec').concat([{ k: 'reviewsSec.button', t: 'text', l: 'Button text' }]) },
    { id: 'faq', icon: '❓', title: 'FAQ', desc: 'Frequently asked questions and answers.', keys: ['faq'],
      fields: head('faq', false).concat([{ k: 'faq.items', t: 'items', l: 'Questions', item: [{ k: 'q', t: 'text', l: 'Question' }, { k: 'a', t: 'textarea', l: 'Answer', rows: 3 }], itemName: 'question' }]) },
    { id: 'visit', icon: '📍', title: 'Visit Us & Contact Form', desc: 'Headings above the store details and the message form.', keys: ['visit'],
      fields: head('visit').concat([{ k: 'visit.formTitle', t: 'text', l: 'Message form – title' }, { k: 'visit.formSub', t: 'text', l: 'Message form – short text' }]) },
    { id: 'careersBar', icon: '💼', title: 'Careers Bar', desc: 'The bar near the bottom of the home page inviting people to apply.', keys: ['careersBar'],
      fields: [{ k: 'careersBar.title', t: 'text', l: 'Heading' }, { k: 'careersBar.text', t: 'textarea', l: 'Text', rows: 2 }, { k: 'careersBar.button', t: 'text', l: 'Button text' }] },
    { id: 'supermarket', icon: '🛒', title: 'Supermarket Page', desc: 'Everything on the supermarket page: name, photos, opening hours and the list of aisles.',
      keys: ['supermarketName', 'supermarketTagline', 'supermarketPill', 'supermarketText', 'supermarketHours', 'supermarketImages', 'supermarketWelcome', 'supermarketPoints', 'supermarketAislesHead', 'supermarketAisles', 'supermarketFindNote'],
      fields: [
        { k: 'supermarketName', t: 'text', l: 'Supermarket name' }, { k: 'supermarketTagline', t: 'text', l: 'Tagline' }, { k: 'supermarketPill', t: 'text', l: 'Small tag above the name' },
        { k: 'supermarketText', t: 'textarea', l: 'Welcome paragraph', rows: 3 }, { k: 'supermarketHours', t: 'text', l: 'Supermarket opening hours' },
        { k: 'supermarketImages', t: 'images', l: 'Supermarket photos', hint: 'The first photo is also used as a banner background. The first three fill the tiles; any extra photos appear in a gallery.' },
        { k: 'supermarketWelcome', t: 'text', l: 'Welcome heading', hint: 'Use *stars* to highlight words' },
        { k: 'supermarketPoints', t: 'list', l: 'Tick points', itemName: 'point' },
        { k: 'supermarketAislesHead.label', t: 'text', l: 'Aisles – small label' }, { k: 'supermarketAislesHead.title', t: 'text', l: 'Aisles – heading' }, { k: 'supermarketAislesHead.sub', t: 'text', l: 'Aisles – short text' },
        { k: 'supermarketAisles', t: 'items', l: 'Aisles / departments', item: [{ k: 'icon', t: 'emoji', l: 'Icon' }, { k: 'name', t: 'text', l: 'Name' }, { k: 'note', t: 'text', l: 'What is in it' }], itemName: 'aisle' },
        { k: 'supermarketFindNote', t: 'text', l: 'Note on the "Visit us" card (e.g. where the entrance is)' }] },
    { id: 'pages', icon: '📄', title: 'Other Page Banners', desc: 'The title banner at the top of the Careers, News & Media, Reviews and Consultation pages.', keys: ['pages'],
      fields: [].concat(
        [['careers', 'Careers page'], ['media', 'News & Media page'], ['reviews', 'Reviews page'], ['consult', 'Consultation page']].reduce(function (a, p) {
          return a.concat([{ k: 'pages.' + p[0] + '.label', t: 'text', l: p[1] + ' – small label' }, { k: 'pages.' + p[0] + '.title', t: 'text', l: p[1] + ' – heading', hint: 'Use *stars* to highlight words' }, { k: 'pages.' + p[0] + '.sub', t: 'textarea', l: p[1] + ' – text', rows: 2 }]);
        }, [])) }
  ];

  /* ---------- helpers ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function getPath(o, p) { return String(p).split('.').reduce(function (a, k) { return a == null ? a : a[k]; }, o); }
  function setPath(o, p, v) { var ks = String(p).split('.'), last = ks.pop(), t = o; ks.forEach(function (k) { if (t[k] == null || typeof t[k] !== 'object') t[k] = {}; t = t[k]; }); t[last] = v; }
  function merge(base, over) {
    Object.keys(over || {}).forEach(function (k) {
      var v = over[k];
      if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) merge(base[k], v); else base[k] = v;
    });
    return base;
  }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') e.className = attrs[k]; else if (k === 'text') e.textContent = attrs[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function token() { return sessionStorage.getItem('eld_token'); }

  /* ---------- field widgets (all read/write the draft through a get/set pair) ---------- */
  function textInput(f, get, set) {
    var inp = f.t === 'textarea' ? el('textarea', { rows: f.rows || 3 }) : el('input', { type: 'text' });
    inp.value = get() == null ? '' : get();
    if (f.t === 'emoji') { inp.style.maxWidth = '120px'; inp.style.fontSize = '20px'; }
    if (f.t === 'link') { inp.setAttribute('list', 'ce-links'); }
    inp.addEventListener('input', function () { set(inp.value); });
    return inp;
  }
  function stringList(f, get, set) {
    var wrap = el('div', { class: 'ce-list' });
    function draw() {
      wrap.innerHTML = '';
      var arr = get() || [];
      arr.forEach(function (v, i) {
        var inp = el('input', { type: 'text' }); inp.value = v;
        inp.addEventListener('input', function () { arr[i] = inp.value; set(arr); });
        wrap.appendChild(el('div', { class: 'ce-row' }, [inp, mini('▲', 'Move up', function () { move(arr, i, -1); set(arr); draw(); }), mini('▼', 'Move down', function () { move(arr, i, 1); set(arr); draw(); }), mini('✕', 'Remove', function () { arr.splice(i, 1); set(arr); draw(); }, true)]));
      });
      wrap.appendChild(el('button', { class: 'ce-add', type: 'button', text: '+ Add ' + (f.itemName || 'item'), onclick: function () { arr.push(''); set(arr); draw(); } }));
    }
    draw(); return wrap;
  }
  function itemList(f, get, set) {
    var wrap = el('div', { class: 'ce-items' });
    function draw() {
      wrap.innerHTML = '';
      var arr = get() || [];
      arr.forEach(function (it, i) {
        var grid = el('div', { class: 'ce-grid' });
        f.item.forEach(function (sf) {
          grid.appendChild(field(sf, function () { return it[sf.k]; }, function (v) { it[sf.k] = v; set(arr); }, true));
        });
        wrap.appendChild(el('div', { class: 'ce-item' }, [
          el('div', { class: 'ce-item-head' }, [el('b', { text: (f.itemName || 'Item').replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + (i + 1) }),
            el('span', {}, [mini('▲', 'Move up', function () { move(arr, i, -1); set(arr); draw(); }), mini('▼', 'Move down', function () { move(arr, i, 1); set(arr); draw(); }), mini('✕', 'Remove', function () { if (confirm('Remove this ' + (f.itemName || 'item') + '?')) { arr.splice(i, 1); set(arr); draw(); } }, true)])]),
          grid]));
      });
      wrap.appendChild(el('button', { class: 'ce-add', type: 'button', text: '+ Add ' + (f.itemName || 'item'), onclick: function () { var n = {}; f.item.forEach(function (sf) { n[sf.k] = ''; }); arr.push(n); set(arr); draw(); } }));
    }
    draw(); return wrap;
  }
  function imageList(f, get, set) {
    var wrap = el('div', { class: 'ce-imgs' }), msg = el('div', { class: 'ce-note' });
    function draw() {
      wrap.innerHTML = '';
      var arr = get() || [];
      var row = el('div', { class: 'ce-thumbs' });
      arr.forEach(function (u, i) {
        row.appendChild(el('div', { class: 'ce-thumb' }, [
          el('img', { src: u.replace(/^\.\.\//, '../') , alt: '' }),
          el('div', { class: 'ce-thumb-btns' }, [mini('◀', 'Move left', function () { move(arr, i, -1); set(arr); draw(); }), mini('▶', 'Move right', function () { move(arr, i, 1); set(arr); draw(); }), mini('✕', 'Remove photo', function () { arr.splice(i, 1); set(arr); draw(); }, true)])]));
      });
      wrap.appendChild(row);
      var file = el('input', { type: 'file', accept: 'image/*', multiple: 'multiple', style: 'display:none' });
      file.addEventListener('change', async function () {
        var files = Array.prototype.slice.call(file.files); if (!files.length) return;
        for (var n = 0; n < files.length; n++) {
          msg.textContent = 'Uploading ' + (n + 1) + ' of ' + files.length + '…';
          var fd = new FormData(); fd.append('image', files[n]);
          try {
            var r = await fetch('/api/media/upload', { method: 'POST', headers: token() ? { Authorization: 'Bearer ' + token() } : {}, body: fd });
            var j = await r.json(); if (!r.ok) throw new Error(j.message || 'Upload failed');
            arr.push(j.data.url);
          } catch (e) { msg.textContent = 'Upload failed: ' + e.message; file.value = ''; return; }
        }
        msg.textContent = 'Uploaded ✓ — click "Save changes" to publish.'; set(arr); file.value = ''; draw(); wrap.appendChild(msg);
      });
      wrap.appendChild(file);
      wrap.appendChild(el('button', { class: 'ce-add', type: 'button', text: '📷 Upload photo(s)', onclick: function () { file.click(); } }));
      wrap.appendChild(msg);
    }
    draw(); return wrap;
  }
  function mini(label, title, fn, danger) { return el('button', { class: 'ce-mini' + (danger ? ' danger' : ''), type: 'button', title: title, text: label, onclick: fn }); }
  function move(arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) return; var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }

  function field(f, get, set, compact) {
    var input;
    if (f.t === 'list') input = stringList(f, get, set);
    else if (f.t === 'items') input = itemList(f, get, set);
    else if (f.t === 'images') input = imageList(f, get, set);
    else input = textInput(f, get, set);
    return el('div', { class: 'ce-field' + (compact ? ' compact' : '') + (f.t === 'items' || f.t === 'images' || f.t === 'list' || f.t === 'textarea' ? ' wide' : '') }, [
      el('label', { text: f.l }), input, f.hint ? el('div', { class: 'ce-hint', text: f.hint }) : null]);
  }

  /* ---------- sections ---------- */
  function renderSection(sec) {
    var body = el('div', { class: 'ce-body' }), grid = el('div', { class: 'ce-grid' });
    sec.fields.forEach(function (f) {
      grid.appendChild(field(f, function () { return getPath(draft, f.k); }, function (v) { setPath(draft, f.k, v); markDirty(sec.id); }));
    });
    body.appendChild(grid);
    var status = el('span', { class: 'ce-status', id: 'ce-status-' + sec.id });
    body.appendChild(el('div', { class: 'ce-actions' }, [
      el('button', { class: 'ce-save', type: 'button', text: 'Save changes', onclick: function () { saveSection(sec, status); } }),
      el('button', { class: 'ce-reset', type: 'button', text: 'Reset this section to default', onclick: function () { resetSection(sec, status); } }),
      status]));
    var card = el('div', { class: 'ce-card', id: 'ce-card-' + sec.id }, [
      el('button', { class: 'ce-head', type: 'button', onclick: function () { card.classList.toggle('open'); } }, [
        el('span', { class: 'ce-ico', text: sec.icon }), el('span', { class: 'ce-ttl' }, [el('b', { text: sec.title }), el('small', { text: sec.desc })]), el('span', { class: 'ce-caret', text: '▾' })]),
      body]);
    return card;
  }
  function markDirty(id) { var s = document.getElementById('ce-status-' + id); if (s) { s.textContent = 'Unsaved changes'; s.className = 'ce-status dirty'; } }
  function currentOverridesFor(sec) {
    var out = clone(saved);
    sec.keys.forEach(function (k) {
      if (JSON.stringify(draft[k]) === JSON.stringify(DEFAULTS[k])) delete out[k]; else out[k] = clone(draft[k]);
    });
    return out;
  }
  async function persist(over) {
    var r = await fetch('/api/site-content', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() }, body: JSON.stringify(over) });
    var j = await r.json().catch(function () { return {}; });
    if (!r.ok) throw new Error(j.message || 'Could not save');
    saved = j.data || over;
    try { localStorage.setItem('dpl_site_content', JSON.stringify(saved)); } catch (e) {}
    return saved;
  }
  async function saveSection(sec, status) {
    status.textContent = 'Saving…'; status.className = 'ce-status';
    try { await persist(currentOverridesFor(sec)); status.textContent = 'Saved ✓ — live on the website'; status.className = 'ce-status ok'; }
    catch (e) { status.textContent = 'Not saved: ' + e.message; status.className = 'ce-status err'; }
  }
  async function resetSection(sec, status) {
    if (!confirm('Reset "' + sec.title + '" to the original text? Your changes in this section will be lost.')) return;
    sec.keys.forEach(function (k) { draft[k] = clone(DEFAULTS[k]); });
    try { await persist(currentOverridesFor(sec)); } catch (e) { status.textContent = 'Not saved: ' + e.message; status.className = 'ce-status err'; return; }
    var card = document.getElementById('ce-card-' + sec.id), wasOpen = card.classList.contains('open'), fresh = renderSection(sec);
    if (wasOpen) fresh.classList.add('open'); card.replaceWith(fresh);
    var s2 = document.getElementById('ce-status-' + sec.id); s2.textContent = 'Reset to default ✓'; s2.className = 'ce-status ok';
  }

  /* ---------- panel ---------- */
  window.initContentEditor = async function () {
    var root = document.getElementById('ce-root'); if (!root) return;
    if (loaded) return;
    root.innerHTML = '<div class="ce-note">Loading website content…</div>';
    try {
      var r = await fetch('/api/site-content', { cache: 'no-store' }), j = await r.json();
      saved = (j && j.data) || {};
    } catch (e) { saved = {}; }
    draft = merge(clone(DEFAULTS), clone(saved));
    root.innerHTML = '';
    var dl = el('datalist', { id: 'ce-links' }, PAGE_LINKS.map(function (p) { return el('option', { value: p[0], text: p[1] }); }));
    root.appendChild(dl);
    SECTIONS.forEach(function (sec) { root.appendChild(renderSection(sec)); });
    loaded = true;
  };
})();
