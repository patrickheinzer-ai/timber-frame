/* timber-frame.ch – Seitenlogik (ausgelagert, damit die Content-Security-Policy ohne 'unsafe-inline' auskommt) */
(function () {
  'use strict';

  /* Einladungs-/Passwort-Links von Netlify Identity an die Verwaltung weiterreichen
     (ersetzt das frühere Identity-Widget auf der Startseite) */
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
  function note(boxId, cls, text) {
    var box = document.getElementById(boxId);
    box.replaceChildren(el('p', cls, text));
  }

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
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { lb.classList.remove('open'); closeModal(); }
  });

  /* Nur Bildpfade aus der eigenen Website zulassen */
  function safeImage(src) {
    return typeof src === 'string' && /^\/?bilder\/[^\s"'<>]+$/.test(src) ? src : null;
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
        img.alt = (it.title || '') + ' ' + (it.subtitle || '');
        img.loading = 'lazy';
        var cap = el('figcaption');
        cap.appendChild(el('b', null, it.title || ''));
        cap.appendChild(el('span', null, it.subtitle || ''));
        fig.appendChild(img);
        fig.appendChild(cap);
        fig.addEventListener('click', function () { lbimg.src = src; lb.classList.add('open'); });
        grid.appendChild(fig);
      });
      initReveal();
    })
    .catch(function () { note('galerie', 'galerie-loading', 'Galerie konnte nicht geladen werden.'); });

  /* Leistungen aus leistungen.json laden */
  fetch('leistungen.json?v=' + Date.now())
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var box = document.getElementById('leistungen');
      box.replaceChildren();
      (data.items || []).forEach(function (it) {
        var row = el('div', 'svc clickable');
        var txt = el('div', 'txt');
        txt.appendChild(el('b', null, it.title || ''));
        txt.appendChild(el('small', null, it.short || ''));
        row.appendChild(el('span', 'dot'));
        row.appendChild(txt);
        row.appendChild(el('span', 'more', '+'));
        row.addEventListener('click', function () { openModal(it); });
        box.appendChild(row);
      });
    })
    .catch(function () { note('leistungen', 'error-note', 'Leistungen konnten nicht geladen werden.'); });

  /* Einblend-Animation */
  function initReveal() {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(function (n, i) {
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
