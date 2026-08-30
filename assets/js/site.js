/* =========================================================================
   Vinay Swaminathan — behaviour

   Two rules hold throughout:
   1. Nothing is hidden by CSS until this file confirms the matching system
      is running. A blocked or broken script leaves every word visible.
   2. Every effect answers to prefers-reduced-motion.
   ========================================================================= */

(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------------------------------------------------------------
     1. Reveals — one entrance per element, then it is left alone
     --------------------------------------------------------------------- */
  var revealSel = '[data-reveal], [data-reveal-group], .lines, .rule, .figure, .wheel-draw';
  var targets = document.querySelectorAll(revealSel);

  var showAll = function () {
    Array.prototype.forEach.call(targets, function (el) { el.classList.add('is-in'); });
  };

  if (targets.length && 'IntersectionObserver' in window && !reduce.matches) {
    try {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });

      // Only now may CSS hide anything.
      root.classList.add('reveal-ready');

      Array.prototype.forEach.call(targets, function (el) { io.observe(el); });

      // Anything already on screen arrives without waiting for a scroll.
      window.setTimeout(function () {
        Array.prototype.forEach.call(targets, function (el) {
          var b = el.getBoundingClientRect();
          if (b.top < window.innerHeight && b.bottom > 0) el.classList.add('is-in');
        });
      }, 80);

      // Safety net: never leave anything invisible.
      window.setTimeout(showAll, 4000);
    } catch (err) {
      root.classList.remove('reveal-ready');
      showAll();
    }
  } else {
    showAll();
  }

  if (typeof reduce.addEventListener === 'function') {
    reduce.addEventListener('change', function (e) {
      if (e.matches) { root.classList.remove('reveal-ready'); showAll(); }
    });
  }

  /* ---------------------------------------------------------------------
     2. Header — quieter going down, returns coming up
     --------------------------------------------------------------------- */
  var head = document.getElementById('site-head');
  if (head) {
    var lastY = window.scrollY;
    var ticking = false;

    var onScroll = function () {
      var y = window.scrollY;
      head.classList.toggle('is-scrolled', y > 24);

      var goingDown = y > lastY;
      var pastHero = y > 220;
      var menuOpen = head.classList.contains('is-open');
      head.classList.toggle('is-hidden', goingDown && pastHero && !menuOpen);

      lastY = y;
    };

    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () { ticking = false; onScroll(); });
    }, { passive: true });
    onScroll();
  }

  /* ---------------------------------------------------------------------
     3. Navigation
     No JS: the nav carries no hidden attribute, so it stays open and usable.
     --------------------------------------------------------------------- */
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('site-nav');

  if (toggle && nav) {
    var mobile = window.matchMedia('(max-width: 860px)');

    var setOpen = function (open, returnFocus) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.hidden = !open;
      if (head) head.classList.toggle('is-open', open);
      if (!open && returnFocus) toggle.focus();
    };

    var sync = function () {
      if (mobile.matches) {
        if (toggle.getAttribute('aria-expanded') !== 'true') setOpen(false, false);
      } else {
        nav.hidden = false;
        nav.removeAttribute('hidden');
        toggle.setAttribute('aria-expanded', 'false');
        if (head) head.classList.remove('is-open');
      }
    };

    sync();
    if (typeof mobile.addEventListener === 'function') mobile.addEventListener('change', sync);
    else if (typeof mobile.addListener === 'function') mobile.addListener(sync);
    window.addEventListener('resize', sync, { passive: true });

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true', false);
    });
    nav.addEventListener('click', function (e) {
      if (mobile.matches && e.target.closest('a')) setOpen(false, false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobile.matches && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false, true);
      }
    });
    document.addEventListener('click', function (e) {
      if (!mobile.matches || toggle.getAttribute('aria-expanded') !== 'true') return;
      if (!nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false, false);
    });
  }

  /* ---------------------------------------------------------------------
     4. FACE — four letters, one open at a time
     Fail-open: the rail is hidden and all four panels are shown until this
     runs, so the whole framework reads without JavaScript.
     --------------------------------------------------------------------- */
  var face = document.getElementById('face');
  if (face) {
    var keys = Array.prototype.slice.call(face.querySelectorAll('.face__key'));
    var panels = Array.prototype.slice.call(face.querySelectorAll('.face__panel'));

    if (keys.length && keys.length === panels.length) {
      var open = function (stage, moveFocus) {
        keys.forEach(function (k) {
          var on = k.dataset.stage === stage;
          k.setAttribute('aria-selected', on ? 'true' : 'false');
          k.tabIndex = on ? 0 : -1;
          if (on && moveFocus) k.focus();
        });
        panels.forEach(function (p) {
          var on = p.dataset.stage === stage;
          p.hidden = !on;
          if (on) {
            p.removeAttribute('data-opening');
            void p.offsetWidth;
            p.setAttribute('data-opening', '');
          }
        });
      };

      keys.forEach(function (k, i) {
        k.addEventListener('click', function () { open(k.dataset.stage, false); });
        k.addEventListener('keydown', function (e) {
          var next = null;
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = keys[(i + 1) % keys.length];
          else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = keys[(i - 1 + keys.length) % keys.length];
          else if (e.key === 'Home') next = keys[0];
          else if (e.key === 'End') next = keys[keys.length - 1];
          if (!next) return;
          e.preventDefault();
          open(next.dataset.stage, true);
        });
      });

      face.classList.add('face-ready');
      open(keys[0].dataset.stage, false);
    }
  }

  /* ---------------------------------------------------------------------
     5. Alignment Call form
     Native validation stays in charge; this only gathers what needs
     attention, and shows the acknowledgement on return with ?sent=1.
     --------------------------------------------------------------------- */
  var sent = document.getElementById('form-sent');
  var form = document.getElementById('alignment-form');

  if (sent && /(?:^|[?&])sent=1(?:&|$)/.test(window.location.search)) {
    sent.hidden = false;
    if (form) form.hidden = true;
    sent.setAttribute('tabindex', '-1');
    sent.focus();
  }

  var summary = document.getElementById('form-errors');
  if (form && summary) {
    var list = summary.querySelector('ul');
    var pending = [];
    var render = null;

    var labelFor = function (f) {
      if (f.getAttribute('data-error-label')) return f.getAttribute('data-error-label');
      if (f.type === 'radio' || f.type === 'checkbox') {
        var group = f.closest('fieldset');
        var legend = group && group.querySelector('legend');
        if (legend) return legend.textContent.replace('*', '').trim();
      }
      var lab = form.querySelector('label[for="' + f.id + '"]');
      return lab ? lab.textContent.replace('*', '').trim() : 'This field';
    };

    // "invalid" fires per field before the browser blocks the submit, and it
    // does not bubble — hence capture.
    form.addEventListener('invalid', function (e) {
      if (pending.indexOf(e.target) === -1) pending.push(e.target);
      if (render) return;
      render = window.setTimeout(function () {
        render = null;
        var seen = {}, items = [];
        pending.forEach(function (f) {
          var key = f.name || f.id;
          if (seen[key]) return;
          seen[key] = true;
          if (!f.id) f.id = 'field-' + key;
          items.push('<li><a href="#' + f.id + '">' + labelFor(f) + '</a></li>');
        });
        pending = [];
        list.innerHTML = items.join('');
        summary.hidden = false;
      }, 0);
    }, true);

    form.addEventListener('submit', function () {
      summary.hidden = true;
      list.innerHTML = '';
    });

    summary.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      var t = document.getElementById(a.getAttribute('href').slice(1));
      if (!t) return;
      e.preventDefault();
      t.focus();
    });
  }
}());
