/* Diadem Pharmacy Limited — home page behaviour */
(function () {
  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ── Editable page content (defaults in shared/site-config.js, edited in the admin portal) ── */
  var heroTimer = null;
  function $(id) { return document.getElementById(id); }
  function rich(t) { return window.siteRich ? window.siteRich(t) : escapeHtml(t); }
  function head(id, o) {
    var e = $(id); if (!e || !o) return;
    var l = e.querySelector('.section-label'), h = e.querySelector('h2'), p = e.querySelector('p');
    if (l) { l.textContent = o.label || ''; l.style.display = o.label ? '' : 'none'; }
    if (h) h.innerHTML = rich(o.title || '');
    if (p) { p.textContent = o.sub || ''; p.style.display = o.sub ? '' : 'none'; }
  }
  function tile(id, t) {
    var a = $(id); if (!a || !t) return;
    a.href = t.link || '#';
    a.querySelector('small').textContent = t.label || '';
    a.querySelector('h3').textContent = t.title || '';
    a.querySelector('.go').textContent = t.linkText || '';
    a.querySelector('.em').textContent = t.emoji || '';
  }
  function renderHero(S) {
    var H = S.hero || {};
    $('hero-tag').textContent = H.tag || ''; $('hero-tag').style.display = H.tag ? '' : 'none';
    $('hero-title').innerHTML = rich(H.title || '');
    $('hero-text').textContent = H.text || '';
    var b1 = $('hero-btn1'), b2 = $('hero-btn2');
    b1.textContent = H.btn1Text || ''; b1.href = H.btn1Link || '#'; b1.style.display = H.btn1Text ? '' : 'none';
    b2.textContent = H.btn2Text || ''; b2.href = H.btn2Link || '#'; b2.style.display = H.btn2Text ? '' : 'none';
    tile('tile1', H.tile1); tile('tile2', H.tile2);
    /* background photos */
    var box = $('hb-bg'), hero = $('hb-main'); if (!box || !hero) return;
    clearInterval(heroTimer); box.innerHTML = '';
    var imgs = H.images || [];
    hero.classList.toggle('has-img', imgs.length > 0);
    imgs.forEach(function (src, i) {
      var d = document.createElement('div'); d.className = 'slide' + (i === 0 ? ' on' : '');
      d.style.backgroundImage = 'url("' + src + '")'; box.appendChild(d);
    });
    if (imgs.length > 1) {
      var n = 0, slides = box.querySelectorAll('.slide');
      heroTimer = setInterval(function () { slides[n].classList.remove('on'); n = (n + 1) % slides.length; slides[n].classList.add('on'); }, 6000);
    }
  }
  function cards(id, items, tpl) { var e = $(id); if (e) e.innerHTML = (items || []).map(tpl).join(''); }
  function renderHome() {
    var S = window.SITE || {};
    renderHero(S);
    cards('trust-list', S.trust, function (t) { return '<div class="fi"><div class="ic">' + escapeHtml(t.icon) + '</div><div><h5>' + escapeHtml(t.title) + '</h5><p>' + escapeHtml(t.text) + '</p></div></div>'; });
    var A = S.about || {};
    $('ab-panel-title').textContent = A.panelTitle || ''; $('ab-panel-text').textContent = A.panelText || '';
    $('ab-panel-bullets').innerHTML = (A.panelBullets || []).map(function (b) { return '<li>' + escapeHtml(b) + '</li>'; }).join('');
    head('h-about', A);
    var sub = document.querySelector('#h-about .sub'); if (sub) sub.textContent = A.sub || '';
    cards('ab-items', A.items, function (t) { return '<div class="ab-item"><div class="n">' + escapeHtml(t.icon) + '</div><div><h5>' + escapeHtml(t.title) + '</h5><p>' + escapeHtml(t.text) + '</p></div></div>'; });
    head('h-range', S.range); cards('range-grid', (S.range || {}).items, function (t) { return '<div class="rg"><div class="e">' + escapeHtml(t.icon) + '</div><h4>' + escapeHtml(t.title) + '</h4><p>' + escapeHtml(t.text) + '</p></div>'; });
    head('h-services', S.services); cards('svc-grid', (S.services || {}).items, function (t) { return '<div class="svc"><div class="i">' + escapeHtml(t.icon) + '</div><h4>' + escapeHtml(t.title) + '</h4><p>' + escapeHtml(t.text) + '</p></div>'; });
    head('h-team', S.team);
    head('h-media', S.mediaSec); if ($('md-btn')) $('md-btn').textContent = (S.mediaSec || {}).button || '';
    head('h-tips', S.tips); var T = S.tips || {};
    cards('tips-grid', T.items, function (t, i) { return '<div class="tip"><div class="k">Tip 0' + (i + 1) + '</div><h4>' + escapeHtml(t.title) + '</h4><p>' + escapeHtml(t.text) + '</p></div>'; });
    $('tips-note').textContent = T.note || ''; $('tips-note').style.display = T.note ? '' : 'none';
    head('h-reviews', S.reviewsSec); if ($('rev-btn')) $('rev-btn').textContent = (S.reviewsSec || {}).button || '';
    head('h-faq', S.faq);
    var fl = $('faq-list');
    if (fl) fl.innerHTML = ((S.faq || {}).items || []).map(function (f) {
      return '<div class="faq-item" style="background:#fff;overflow:hidden"><button onclick="this.parentElement.classList.toggle(\'open\')" style="width:100%;text-align:left;padding:20px 24px;background:none;border:none;cursor:pointer;font-family:var(--ff-body);font-weight:700;font-size:15.5px;color:var(--ink);display:flex;justify-content:space-between;align-items:center;gap:12px">' + escapeHtml(f.q) + '<span style="flex-shrink:0;color:var(--red);font-size:20px">＋</span></button><div class="faq-answer"><p style="padding:0 24px 22px;color:#4F5B7A;font-size:14.5px;line-height:1.75">' + escapeHtml(f.a) + '</p></div></div>';
    }).join('');
    head('h-visit', S.visit); var V = S.visit || {};
    $('vc-form-title').textContent = V.formTitle || ''; $('vc-form-sub').textContent = V.formSub || '';
    var C = S.careersBar || {};
    $('cb-title').textContent = C.title || ''; $('cb-text').textContent = C.text || ''; $('cb-btn').textContent = C.button || '';
    if (window.applySite) window.applySite();
  }
  renderHome();
  document.addEventListener('site-content-updated', renderHome);

  /* ── Team (admin-managed staff list) ── */
  var TEAM_LABELS = { pharmacists: 'Pharmacists', technicians: 'Pharmacy Technicians', 'customer-care': 'Customer Care', delivery: 'Delivery', management: 'Management' };
  var teamState = { all: [], dept: 'All' };
  function deptLabel(d) { return TEAM_LABELS[d] || d || ''; }
  function renderTeam() {
    var grid = document.getElementById('tm-grid'), tabs = document.getElementById('tm-tabs');
    if (!grid) return;
    var list = teamState.all;
    if (!list.length) {
      if (tabs) tabs.innerHTML = '';
      grid.innerHTML = '<div class="tm-empty">Our team directory is coming soon.</div>';
      return;
    }
    var depts = []; list.forEach(function (s) { var d = s.department || s.dept || ''; if (d && depts.indexOf(d) === -1) depts.push(d); });
    if (tabs) {
      tabs.innerHTML = depts.length > 1 ? ['All'].concat(depts).map(function (d) {
        return '<button class="tm-tab' + (d === teamState.dept ? ' active' : '') + '" data-d="' + escapeHtml(d) + '">' + escapeHtml(d === 'All' ? 'All' : deptLabel(d)) + '</button>';
      }).join('') : '';
      tabs.querySelectorAll('.tm-tab').forEach(function (b) {
        b.addEventListener('click', function () { teamState.dept = b.getAttribute('data-d'); renderTeam(); });
      });
    }
    var shown = list.filter(function (s) { return teamState.dept === 'All' || (s.department || s.dept) === teamState.dept; });
    grid.innerHTML = shown.map(function (s) {
      var d = s.department || s.dept || '';
      var photo = s.photoUrl ? '<img src="' + escapeHtml(s.photoUrl) + '" alt="' + escapeHtml(s.name) + '" loading="lazy" />' : '<span>' + escapeHtml(initials(s.name)) + '</span>';
      return '<div class="tm"><div class="ph">' + photo + '</div><div class="tx"><h4>' + escapeHtml(s.name) + '</h4><div class="role">' + escapeHtml(s.role || '') + '</div>' +
        (d ? '<span class="dp">' + escapeHtml(deptLabel(d)) + '</span>' : '') + '</div></div>';
    }).join('');
  }
  async function loadTeam() {
    var grid = document.getElementById('tm-grid');
    try {
      var res = await api.get('/staff?limit=200');
      teamState.all = (res.staff || []).filter(function (s) { return (s.status || 'Active') !== 'Inactive'; })
        .sort(function (a, b) { return (b.sortOrder || 0) - (a.sortOrder || 0); });
      renderTeam();
    } catch (e) {
      if (grid) grid.innerHTML = '<div class="tm-empty">Our team directory is unavailable right now. Please check back soon.</div>';
    }
  }

  /* ── Media preview (admin-managed announcements, news, gallery) ── */
  async function loadMedia() {
    var grid = document.getElementById('md-grid'), gal = document.getElementById('gal-row');
    if (!grid) return;
    try {
      var res = await api.get('/media?limit=300');
      var items = (res.media || res.items || []).filter(function (m) { return (m.status || 'Published') !== 'Draft'; })
        .sort(function (a, b) { return (b.sortOrder || 0) - (a.sortOrder || 0); });
      var posts = items.filter(function (m) { return m.category === 'announcement' || m.category === 'news'; }).slice(0, 3);
      var pics = items.filter(function (m) { return m.category === 'gallery' && m.imageUrl; }).slice(0, 4);
      if (!posts.length) { grid.innerHTML = '<div class="md-empty">Updates and announcements will appear here soon.</div>'; }
      else grid.innerHTML = posts.map(function (m) {
        var top = m.imageUrl ? '<img src="' + escapeHtml(m.imageUrl) + '" alt="" loading="lazy" />' : escapeHtml(m.icon || '📰');
        return '<div class="md"><div class="top">' + top + (m.tag ? '<span class="tg">' + escapeHtml(m.tag) + '</span>' : '') + '</div>' +
          '<div class="bd"><div class="dt">' + escapeHtml(m.dateLabel || '') + '</div><h4>' + escapeHtml(m.title) + '</h4><p>' + escapeHtml(m.body || '') + '</p></div></div>';
      }).join('');
      if (gal) gal.innerHTML = pics.map(function (m) { return '<img src="' + escapeHtml(m.imageUrl) + '" alt="' + escapeHtml(m.title || 'Gallery photo') + '" loading="lazy" />'; }).join('');
    } catch (e) {
      grid.innerHTML = '<div class="md-empty">Updates are unavailable right now. Please check back soon.</div>';
    }
  }

  function initials(name) {
    var p = String(name || '').trim().split(/\s+/);
    return ((p[0] || '')[0] || '').toUpperCase() + ((p.length > 1 ? p[p.length - 1][0] : '') || '').toUpperCase();
  }

  /* ── Customer reviews (from the admin-managed testimonials) ── */
  function renderReviews(items) {
    var grid = document.getElementById('reviews-container');
    if (!grid) return;
    var published = (items || [])
      .filter(function (t) { return (t.status || 'Published') !== 'Draft'; })
      .sort(function (a, b) { return (b.sortOrder || 0) - (a.sortOrder || 0); })
      .slice(0, 3);
    if (!published.length) {
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--text-muted)">Customer reviews coming soon — be the first to <a href="../leave-a-review/leave-a-review.html" style="color:var(--red);font-weight:700">leave one</a>.</div>';
      return;
    }
    grid.innerHTML = published.map(function (t) {
      var stars = Math.max(0, Math.min(5, t.rating || 5));
      return '<div class="testimonial">' +
        '<div class="testimonial-stars">' + '★'.repeat(stars) + '</div>' +
        '<p class="testimonial-text">“' + escapeHtml(t.quote || t.text || '') + '”</p>' +
        '<div class="testimonial-author">' +
          '<div class="author-avatar">' + escapeHtml(initials(t.name)) + '</div>' +
          '<div class="author-info"><div class="name">' + escapeHtml(t.name) + '</div><div class="role">' + escapeHtml(t.role || '') + '</div></div>' +
        '</div></div>';
    }).join('');
  }
  async function loadReviews() {
    var grid = document.getElementById('reviews-container');
    try {
      var res = await api.get('/testimonials?limit=200');
      renderReviews(res.testimonials || []);
    } catch (e) {
      if (grid) grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--text-muted)">Reviews are unavailable right now. Please check back soon.</div>';
    }
  }
  if (typeof api !== 'undefined') { loadReviews(); loadTeam(); loadMedia(); }

  /* ── Close mobile menu when a link is tapped ── */
  document.querySelectorAll('.mobile-menu a').forEach(function (a) {
    a.addEventListener('click', function () {
      document.querySelector('.mobile-menu').classList.remove('open');
      var btn = document.getElementById('hamburger-btn');
      if (btn) btn.classList.remove('is-open');
    });
  });

  /* ── Contact form ── */
  window.submitContact = async function () {
    var name = document.getElementById('contact-name').value.trim();
    var email = document.getElementById('contact-email').value.trim();
    var subject = document.getElementById('contact-subject').value.trim();
    var message = document.getElementById('contact-message').value.trim();
    if (!name || !email || !message) { alert('Please fill in your name, email, and message.'); return; }
    var btn = document.getElementById('contact-submit-btn');
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      await api.post('/messages', { name: name, email: email, subject: subject || 'General Enquiry', message: message });
    } catch (err) {
      btn.disabled = false; btn.textContent = 'Send Message';
      alert('Sorry, something went wrong: ' + err.message);
      return;
    }
    btn.disabled = false; btn.textContent = 'Send Message';
    var phone = (window.SITE && window.SITE.phone) || '';
    document.getElementById('contact-success-msg').textContent =
      'Thank you, ' + name + '! We’ve received your message and will respond within 24 hours.' + (phone ? ' For urgent matters, call ' + phone + '.' : '');
    document.getElementById('contact-success-box').style.display = 'block';
    document.getElementById('contact-form-fields').style.display = 'none';
  };
})();
