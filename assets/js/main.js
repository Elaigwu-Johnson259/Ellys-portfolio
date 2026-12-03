/* ==========================================================================
   Interactions: navigation, reveals, tilt, copy, progress.
   Vanilla JS, no dependencies, ~5 KB.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.getElementById('nav');
  var bar = document.getElementById('progressBar');
  var toggle = document.getElementById('menuToggle');
  var menu = document.getElementById('mobileMenu');
  var yearEl = document.getElementById('year');

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- sticky nav + scroll progress ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (nav) nav.classList.toggle('scrolled', y > 12);
      if (bar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? Math.min(y / max, 1) : 0;
        bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- theme ---------- */
  var root = document.documentElement;
  var themeBtn = document.getElementById('themeToggle');
  var THEME_KEY = 'theme';
  var schemeLight = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function currentTheme() {
    return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function paintTheme(theme, animate) {
    if (animate && !reduceMotion) {
      root.classList.add('theme-switching');
      window.setTimeout(function () { root.classList.remove('theme-switching'); }, 520);
    }
    root.setAttribute('data-theme', theme);
    if (themeMeta) themeMeta.setAttribute('content', theme === 'light' ? '#f4f7fd' : '#05070d');
    if (themeBtn) {
      var label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      themeBtn.setAttribute('aria-label', label);
      themeBtn.setAttribute('title', label);
    }
  }

  function storedTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      return saved === 'light' || saved === 'dark' ? saved : null;
    } catch (e) { return null; }
  }

  paintTheme(currentTheme(), false);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'light' ? 'dark' : 'light';
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      paintTheme(next, true);
    });
  }

  if (schemeLight) {
    var onSchemeChange = function (event) {
      if (storedTheme()) return;
      paintTheme(event.matches ? 'light' : 'dark', true);
    };
    if (schemeLight.addEventListener) schemeLight.addEventListener('change', onSchemeChange);
    else if (schemeLight.addListener) schemeLight.addListener(onSchemeChange);
  }

  /* ---------- mobile menu ---------- */
  function setMenu(open) {
    if (!menu || !toggle) return;
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('menu-open', open);
    // stagger the menu links
    var links = menu.querySelectorAll('nav a');
    for (var i = 0; i < links.length; i++) {
      links[i].style.transitionDelay = open ? (60 + i * 45) + 'ms' : '0ms';
    }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (e) {
      var target = e.target;
      if (target && target.closest && target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && menu.classList.contains('open')) setMenu(false);
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (revealEls.length) {
    // stagger siblings inside the same block
    revealEls.forEach(function (el) {
      var parent = el.parentElement;
      if (!parent) return;
      var group = Array.prototype.filter.call(parent.children, function (c) {
        return c.classList && c.classList.contains('reveal');
      });
      var index = group.indexOf(el);
      if (index > 0) el.style.setProperty('--d', String(Math.min(index, 6) * 70) + 'ms');
    });

    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach(function (el) { el.classList.add('in'); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      revealEls.forEach(function (el) { revealObserver.observe(el); });
    }
  }

  /* ---------- active section in nav ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-links a'));
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var linkFor = {};
    navLinks.forEach(function (a) { linkFor[a.getAttribute('href').slice(1)] = a; });
    var activeObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = linkFor[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.remove('active'); });
          link.classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { activeObserver.observe(s); });
  }

  /* ---------- pointer tilt on project cards ---------- */
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduceMotion) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-tilt]'), function (card) {
      var frame = null;
      card.addEventListener('mousemove', function (e) {
        if (frame) return;
        frame = window.requestAnimationFrame(function () {
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width;
          var py = (e.clientY - r.top) / r.height;
          card.style.setProperty('--rx', ((0.5 - py) * 3.2).toFixed(2) + 'deg');
          card.style.setProperty('--ry', ((px - 0.5) * 3.2).toFixed(2) + 'deg');
          card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
          frame = null;
        });
      }, { passive: true });
      card.addEventListener('mouseleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- copy email ---------- */
  var copyBtn = document.getElementById('copyEmail');
  if (copyBtn) {
    var label = copyBtn.querySelector('.copy-label');
    var original = label ? label.textContent : 'Copy address';
    var timer = null;
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      var done = function () {
        if (!label) return;
        label.textContent = 'Copied';
        clearTimeout(timer);
        timer = setTimeout(function () { label.textContent = original; }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () { fallback(email, done); });
      } else {
        fallback(email, done);
      }
    });

    function fallback(text, done) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (err) { /* no-op */ }
      document.body.removeChild(ta);
    }
  }
  /* ---------- project galleries ---------- */
  var galleries = [].slice.call(document.querySelectorAll('[data-gallery]'));
  var DWELL = 3000;      /* time each image stays before the next one */
  var RESUME = 12000;    /* pause after a manual choice before autoplay resumes */

  galleries.forEach(function (root) {
    var slides = [].slice.call(root.querySelectorAll('[data-slide]'));
    var dots = [].slice.call(root.querySelectorAll('[data-dot]'));
    var prev = root.querySelector('[data-prev]');
    var next = root.querySelector('[data-next]');
    if (slides.length < 2) return;

    var index = 0;
    var timer = null;
    var held = false;
    var visible = true;
    var resumeAt = 0;

    function paint(dir) {
      root.style.setProperty('--dir', String(dir || 1));
      slides.forEach(function (slide, i) {
        var on = i === index;
        slide.classList.toggle('is-active', on);
        slide.setAttribute('aria-hidden', on ? 'false' : 'true');
      });
      dots.forEach(function (dot, i) {
        var on = i === index;
        dot.classList.toggle('is-on', on);
        dot.setAttribute('aria-selected', on ? 'true' : 'false');
        dot.tabIndex = on ? 0 : -1;
      });
    }

    function tick() {
      if (held || !visible || reduceMotion) return;
      if (Date.now() < resumeAt) return;
      go(index + 1, 1);
    }

    function schedule() {
      window.clearInterval(timer);
      if (reduceMotion) return;
      timer = window.setInterval(tick, DWELL);
    }

    function go(target, dir) {
      var total = slides.length;
      var wanted = ((target % total) + total) % total;
      if (wanted === index) return;
      index = wanted;
      paint(dir || 1);
      schedule();
    }

    function choose(target, dir) {
      resumeAt = Date.now() + RESUME;
      go(target, dir);
    }

    if (prev) prev.addEventListener('click', function () { choose(index - 1, -1); });
    if (next) next.addEventListener('click', function () { choose(index + 1, 1); });
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { choose(i, i > index ? 1 : -1); });
    });

    root.addEventListener('mouseenter', function () { held = true; });
    root.addEventListener('mouseleave', function () { held = false; });
    root.addEventListener('focusin', function () { held = true; });
    root.addEventListener('focusout', function (event) {
      if (!root.contains(event.relatedTarget)) held = false;
    });

    root.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') { event.preventDefault(); choose(index + 1, 1); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); choose(index - 1, -1); }
    });

    var startX = null;
    var startY = null;
    root.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'mouse') return;
      startX = event.clientX;
      startY = event.clientY;
      held = true;
    });
    root.addEventListener('pointerup', function (event) {
      if (startX === null) return;
      var dx = event.clientX - startX;
      var dy = event.clientY - startY;
      startX = null;
      held = false;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        choose(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      }
    });
    root.addEventListener('pointercancel', function () { startX = null; held = false; });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          visible = entry.isIntersecting;
          if (visible) schedule();
          else window.clearInterval(timer);
        });
      }, { threshold: 0.35 }).observe(root);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) window.clearInterval(timer);
      else schedule();
    });

    paint(1);
    schedule();
  });
})();
