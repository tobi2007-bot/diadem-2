/* Supermarket page — content comes from shared/site-config.js (editable in the admin portal) */
(function () {
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var timer = null;
  function render() {
    var S = window.SITE || {}, imgs = S.supermarketImages || [];
    var pts = document.getElementById('sm-points');
    if (pts) pts.innerHTML = (S.supermarketPoints || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    var H = S.supermarketAislesHead || {}, hd = document.getElementById('h-aisles');
    if (hd) {
      hd.querySelector('.section-label').textContent = H.label || ''; hd.querySelector('.section-label').style.display = H.label ? '' : 'none';
      hd.querySelector('h2').innerHTML = window.siteRich(H.title || ''); hd.querySelector('p').textContent = H.sub || '';
    }
    var aisles = document.getElementById('sm-aisles');
    if (aisles) aisles.innerHTML = (S.supermarketAisles || []).map(function (a) {
      return '<div class="sm-aisle"><div class="ai">' + esc(a.icon || '🛒') + '</div><h4>' + esc(a.name) + '</h4><p>' + esc(a.note || '') + '</p></div>';
    }).join('');

    /* banner background slideshow */
    var bg = document.getElementById('sm-hero-bg'), hero = document.getElementById('sm-hero');
    if (bg) {
      clearInterval(timer); bg.innerHTML = '';
      hero.classList.toggle('has-img', imgs.length > 0);
      imgs.forEach(function (src, i) {
        var d = document.createElement('div'); d.className = 'slide' + (i === 0 ? ' on' : ''); d.style.backgroundImage = 'url("' + src + '")'; bg.appendChild(d);
      });
      if (imgs.length > 1) {
        var n = 0, sl = bg.querySelectorAll('.slide');
        timer = setInterval(function () { sl[n].classList.remove('on'); n = (n + 1) % sl.length; sl[n].classList.add('on'); }, 6000);
      }
    }
    /* collage (first 3 photos) */
    var slots = document.querySelectorAll('#sm-collage .sm-slot');
    slots.forEach(function (sl, i) {
      if (imgs[i]) { sl.style.backgroundImage = 'url("' + imgs[i] + '")'; sl.classList.add('has-photo'); }
      else { sl.style.backgroundImage = ''; sl.classList.remove('has-photo'); }
    });
    /* gallery (photos beyond the first 3) */
    var extra = imgs.slice(3), gal = document.getElementById('sm-gallery'), gsec = document.getElementById('sm-gallery-sec');
    if (gal) { gal.innerHTML = extra.map(function (src) { return '<img src="' + esc(src) + '" alt="Inside the supermarket" loading="lazy" />'; }).join(''); gsec.style.display = extra.length ? '' : 'none'; }
    if (window.applySite) window.applySite();
  }
  render();
  document.addEventListener('site-content-updated', render);
})();
