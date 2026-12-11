/* Bismillah Bakers — Badin: interactions */
(function () {
  'use strict';

  /* Scroll guard: always land on the hero, never a mid-page restore.
     But honour an explicit #anchor in the URL (shared section links). */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (!location.hash) window.scrollTo(0, 0);

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('mobileMenu');
  function closeMenu() {
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }
  toggle.addEventListener('click', function () {
    var open = menu.hidden;
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  menu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', closeMenu);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) closeMenu();
  });

  /* ---------- Active nav link ---------- */
  var navLinks = document.querySelectorAll('.main-nav a');
  var sections = ['home', 'counter', 'cakes', 'sweets', 'nimko', 'gallery', 'visit']
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var linkFor = {};
  navLinks.forEach(function (a) {
    linkFor[a.getAttribute('href').slice(1)] = a;
  });
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.remove('active'); });
          var l = linkFor[en.target.id];
          if (l) l.classList.add('active');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(function (s) { obs.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var robs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          robs.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { robs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Animated counters (real numbers only) ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals);
      return;
    }
    var start = null;
    var dur = 1100;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var cobs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          animateCounter(en.target);
          cobs.unobserve(en.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cobs.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    var a = item.querySelector('.faq-a');
    q.addEventListener('click', function () {
      var open = q.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('.faq-item .faq-q').forEach(function (other) {
        other.setAttribute('aria-expanded', 'false');
        other.querySelector('.plus').textContent = '+';
      });
      document.querySelectorAll('.faq-item .faq-a').forEach(function (other) {
        other.hidden = true;
      });
      q.setAttribute('aria-expanded', String(!open));
      q.querySelector('.plus').textContent = open ? '+' : '−';
      a.hidden = open;
    });
  });

  /* ---------- Lightbox gallery ---------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lastFocus = null;
  function openLb(btn) {
    lastFocus = document.activeElement;
    lbImg.src = btn.getAttribute('data-full');
    lbImg.alt = btn.querySelector('img').alt;
    lbCap.textContent = btn.getAttribute('data-cap') || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('lbClose').focus();
  }
  function closeLb() {
    lightbox.hidden = true;
    lbImg.src = '';
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll('.gallery-grid button').forEach(function (btn) {
    btn.addEventListener('click', function () { openLb(btn); });
  });
  document.getElementById('lbClose').addEventListener('click', closeLb);
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLb();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !lightbox.hidden) closeLb();
  });

  /* ---------- Order form -> WhatsApp ---------- */
  var form = document.getElementById('orderForm');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = document.getElementById('fName').value.trim() || 'A customer';
    var what = document.getElementById('fWhat').value;
    var when = document.getElementById('fWhen').value.trim();
    var msg = 'Assalam-o-Alaikum, I am ' + name + '. I would like to order: ' + what +
      (when ? ' — for ' + when + '.' : '.') +
      ' (Sent from the Bismillah Bakers Badin website.)';
    window.open('https://wa.me/923012084555?text=' + encodeURIComponent(msg), '_blank');
  });
})();
