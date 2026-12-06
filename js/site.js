/* timber-frame.ch – Seitenlogik (ausgelagert, damit die Content-Security-Policy ohne 'unsafe-inline' auskommt) */
(function () {
  'use strict';

  /* Einladungs-/Passwort-Links von Netlify Identity an die Verwaltung weiterreichen */
  if (/(invite_token|recovery_token|confirmation_token|email_change_token|access_token)=/.test(location.hash)) {
    location.replace('/admin/' + location.hash);
    return;
  }

  document.getElementById('y').textContent = new Date().getFullYear();

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function note(boxId, text) {
    var box = document.getElementById(boxId);
    if (box) box.replaceChildren(el('p', 'hinweis', text));
  }

  /* Menü auf schmalen Bildschirmen */
  var burger = document.getElementById('burger'), navlinks = document.getElementById('navlinks');
  burger.addEventListener('click', function () {
    var offen = navlinks.classList.toggle('offen');
    burger.setAttribute('aria-expanded', offen ? 'true' : 'false');
  });
  navlinks.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      navlinks.classList.remove('offen');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  /* Lightbox */
  var lb = document.getElementById('lb'), lbimg = lb.querySelector('img');
  lb.addEventListener('click', function () { lb.classList.remove('open'); });

  /* Pop-up Leistungen */
  var modal = document.getElementById('modal');
  var mTitle = document.getElementById('modalTitle'),
      mSub = document.getElementById('modalSub'),
      mText = document.getElementById('modalText');
  function openModal(it) {
    mTitle.textContent = it.title || '';
    mSub.textContent = it.short || '';
    mText.textContent = it.detail || '';
    modal.classList.add('open');
  }
  function closeModal() { modal.classList.remove('open'); }
  document.getElementById('modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  /* Lesefenster für die Projektberichte */
  var leser = document.getElementById('leser'),
      lBild = document.getElementById('leserBild'),
      lDatum = document.getElementById('leserDatum'),
      lTitel = document.getElementById('leserTitel'),
      lText = document.getElementById('leserText');
  function closeLeser() {
    leser.classList.remove('open');
    if (location.hash.indexOf('#bericht=') === 0) {
      history.replaceState(null, '', location.pathname + '#werkstatt');
    }
  }
  document.getElementById('leserClose').addEventListener('click', closeLeser);
  leser.addEventListener('click', function (e) { if (e.target === leser) closeLeser(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { lb.classList.remove('open'); closeModal(); closeLeser(); }
  });

  /* Nur Bildpfade aus der eigenen Website zulassen */
  function safeImage(src) {
    return typeof src === 'string' && /^\/?bilder\/[^\s"'<>]+$/.test(src) ? src : null;
  }
  /* Kennung für teilbare Links, aus dem Titel gebildet */
  function slug(s) {
    return String(s || '').toLowerCase()
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  }
  function datumText(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return String(iso);
    return d.toLocaleDateString('de-CH', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /* Galerie aus galerie.json laden – Texte nur als Text einsetzen (kein innerHTML) */
  fetch('galerie.json?v=' + Date.now())
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var grid = document.getElementById('galerie');
      grid.replaceChildren();
      (data.items || []).forEach(function (it) {
        var src = safeImage(it.image);
        if (!src) return;
        var fig = el('figure', 'tile reveal');
        var img = document.createElement('img');
        img.src = src;
        img.alt = ((it.title || '') + ' ' + (it.subtitle || '')).trim();
        img.loading = 'lazy';
        var cap = el('figcaption');
        cap.appendChild(el('b', null, it.title || ''));
        cap.appendChild(el('span', null, it.subtitle || ''));
        fig.appendChild(img);
        fig.appendChild(cap);
        fig.addEventListener('click', function () {
          lbimg.src = src;
          lbimg.alt = img.alt;
          lb.classList.add('open');
        });
        grid.appendChild(fig);
      });
      initReveal();
    })
    .catch(function () { note('galerie', 'Galerie konnte nicht geladen werden.'); });

  /* Leistungen aus leistungen.json laden */
  fetch('leistungen.json?v=' + Date.now())
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var box = document.getElementById('leistungen');
      box.replaceChildren();
      (data.items || []).forEach(function (it) {
        var row = el('button', 'svc reveal');
        row.type = 'button';
        row.appendChild(el('b', null, it.title || ''));
        row.appendChild(el('small', null, it.short || ''));
        row.appendChild(el('span', 'more', 'Mehr dazu'));
        row.addEventListener('click', function () { openModal(it); });
        box.appendChild(row);
      });
      initReveal();
    })
    .catch(function () { note('leistungen', 'Leistungen konnten nicht geladen werden.'); });

  /* Projektberichte aus berichte.json laden */
  function openBericht(it) {
    var src = safeImage(it.image);
    lBild.src = src || '';
    lBild.alt = src ? (it.title || '') : '';
    lDatum.textContent = datumText(it.date);
    lTitel.textContent = it.title || '';
    lText.replaceChildren();
    String(it.text || '').split(/\n\s*\n/).forEach(function (abs) {
      if (abs.trim()) lText.appendChild(el('p', null, abs.trim()));
    });
    leser.classList.add('open');
    history.replaceState(null, '', location.pathname + '#bericht=' + slug(it.title));
  }

  fetch('berichte.json?v=' + Date.now())
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var box = document.getElementById('berichte');
      var items = (data.items || []).filter(function (it) { return it && it.title; });
      box.replaceChildren();
      if (!items.length) { note('berichte', 'Hier entstehen die ersten Berichte.'); return; }
      items.forEach(function (it) {
        var karte = el('button', 'bericht reveal');
        karte.type = 'button';
        var src = safeImage(it.image);
        if (src) {
          var img = document.createElement('img');
          img.src = src;
          img.alt = it.title || '';
          img.loading = 'lazy';
          karte.appendChild(img);
        }
        karte.appendChild(el('p', 'datum', datumText(it.date) || 'Projektbericht'));
        karte.appendChild(el('h3', null, it.title || ''));
        karte.appendChild(el('p', null, it.lead || ''));
        karte.addEventListener('click', function () { openBericht(it); });
        box.appendChild(karte);
      });
      initReveal();
      /* Direkt aufgerufener Bericht (#bericht=…) wird gleich geöffnet */
      var treffer = location.hash.match(/^#bericht=(.+)$/);
      if (treffer) {
        var gesucht = decodeURIComponent(treffer[1]);
        items.some(function (it) {
          if (slug(it.title) === gesucht) { openBericht(it); return true; }
          return false;
        });
      }
    })
    .catch(function () { note('berichte', 'Berichte konnten nicht geladen werden.'); });

  /* Einblend-Animation */
  function initReveal() {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: .12 });
    document.querySelectorAll('.reveal:not(.in)').forEach(function (n, i) {
      n.style.transitionDelay = (i % 3 * 70) + 'ms';
      io.observe(n);
    });
  }
  initReveal();

  /* Cookie-Einwilligung + Google Analytics (lädt erst nach Zustimmung) */
  var GA_ID = 'G-6KTZPLVFQJ', KEY = 'tf-consent';
  function loadGA() {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', GA_ID, { anonymize_ip: true });
  }
  var choice = null;
  try { choice = localStorage.getItem(KEY); } catch (e) {}
  if (choice === 'granted') { loadGA(); }
  else if (choice !== 'denied') {
    var b = document.getElementById('cookie-banner');
    b.classList.add('show');
    document.getElementById('cb-accept').addEventListener('click', function () {
      try { localStorage.setItem(KEY, 'granted'); } catch (e) {}
      b.classList.remove('show');
      loadGA();
    });
    document.getElementById('cb-decline').addEventListener('click', function () {
      try { localStorage.setItem(KEY, 'denied'); } catch (e) {}
      b.classList.remove('show');
    });
  }
})();
