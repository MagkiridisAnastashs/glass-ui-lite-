/*!
 * Glass UI Lite: glass-lite.js
 * MIT License. A small, dependency-free script for the Lite components:
 * theme switch, scroll reveal, pointer spotlight, tabs and accordion.
 *
 * Everything here uses the same class names and data attributes as the full
 * Glass UI kits, so markup you write for Lite keeps working when you upgrade.
 *
 * Public API (window.Glass):
 *   Glass.init(scope?)          wire up the page, or new markup you inserted
 *   Glass.theme.get/set/toggle  read or change the theme ("dark" | "light")
 *
 * Data attributes:
 *   data-glass-theme-toggle     button that switches the theme
 *   data-glass-reveal           fade and rise into view on scroll
 *   data-glass-stagger="80"     on a parent: reveal its children one by one
 *   data-glass-tabs             on a tablist: sliding tabs with arrow keys
 *   data-glass-accordion        "single" keeps one item open at a time
 */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var THEME_KEY = 'glass-theme';

  function $(selector, scope) {
    return (scope || doc).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || doc).querySelectorAll(selector));
  }

  /** Run fn at most once per animation frame. */
  function frameThrottle(fn) {
    var queued = false;
    var lastArgs;
    return function () {
      lastArgs = arguments;
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        fn.apply(null, lastArgs);
      });
    };
  }

  /** Run fn once per element and feature, so init can be called again safely. */
  var registry = new WeakMap();
  function once(el, name, fn) {
    var done = registry.get(el);
    if (!done) {
      done = {};
      registry.set(el, done);
    }
    if (done[name]) return;
    done[name] = true;
    fn(el);
  }

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */
  var theme = {
    get: function () {
      return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    },
    set: function (value, persist) {
      var next = value === 'light' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      if (persist !== false) {
        try {
          localStorage.setItem(THEME_KEY, next);
        } catch (e) {
          /* storage can be blocked; the theme still applies for this visit */
        }
      }
      $$('[data-glass-theme-toggle]').forEach(function (button) {
        button.setAttribute('aria-pressed', String(next === 'light'));
        button.setAttribute('aria-label', next === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
      });
    },
    toggle: function () {
      theme.set(theme.get() === 'light' ? 'dark' : 'light');
    }
  };

  function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch (e) {
      /* ignore */
    }
    theme.set(saved || (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'), false);

    doc.addEventListener('click', function (event) {
      if (event.target.closest('[data-glass-theme-toggle]')) theme.toggle();
    });
  }

  /* ------------------------------------------------------------------------
     Scroll reveal
     ------------------------------------------------------------------------ */
  function initReveal(scope) {
    $$('[data-glass-stagger]', scope).forEach(function (group) {
      var step = Number(group.getAttribute('data-glass-stagger')) || 80;
      $$('[data-glass-reveal]', group).forEach(function (el, index) {
        el.style.setProperty('--glass-delay', String(index * step));
      });
    });

    var items = $$('[data-glass-reveal]:not(.is-visible)', scope);
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        entry.target.classList.add('is-visible');
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------------
     Spotlight: a light that follows the pointer over .glass-spotlight
     ------------------------------------------------------------------------ */
  function initSpotlight() {
    var move = frameThrottle(function (event) {
      var pane = event.target.closest && event.target.closest('.glass-spotlight');
      if (!pane) return;
      var rect = pane.getBoundingClientRect();
      pane.style.setProperty('--mx', event.clientX - rect.left + 'px');
      pane.style.setProperty('--my', event.clientY - rect.top + 'px');
    });
    doc.addEventListener('pointermove', move, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Tabs: roving focus, arrow keys, and a sliding indicator
     ------------------------------------------------------------------------ */
  function initTabs(scope) {
    $$('[data-glass-tabs]', scope).forEach(function (list) {
      once(list, 'tabs', function () {
        var tabs = $$('[role="tab"]', list);
        if (!tabs.length) return;

        function place() {
          var selected = $('[role="tab"][aria-selected="true"]', list);
          if (!selected) return;
          list.style.setProperty('--ind-x', selected.offsetLeft + 'px');
          list.style.setProperty('--ind-w', selected.offsetWidth + 'px');
          list.classList.add('is-ready');
        }

        function select(tab, focus) {
          tabs.forEach(function (item) {
            var active = item === tab;
            item.setAttribute('aria-selected', String(active));
            item.tabIndex = active ? 0 : -1;
            var panel = doc.getElementById(item.getAttribute('aria-controls'));
            if (panel) panel.hidden = !active;
          });
          if (focus) tab.focus();
          place();
        }

        select($('[role="tab"][aria-selected="true"]', list) || tabs[0], false);

        list.addEventListener('click', function (event) {
          var tab = event.target.closest('[role="tab"]');
          if (tab && list.contains(tab)) select(tab, false);
        });

        list.addEventListener('keydown', function (event) {
          var index = tabs.indexOf(doc.activeElement);
          if (index < 0) return;
          var next = null;
          if (event.key === 'ArrowRight') next = tabs[(index + 1) % tabs.length];
          if (event.key === 'ArrowLeft') next = tabs[(index - 1 + tabs.length) % tabs.length];
          if (event.key === 'Home') next = tabs[0];
          if (event.key === 'End') next = tabs[tabs.length - 1];
          if (next) {
            event.preventDefault();
            select(next, true);
          }
        });

        if ('ResizeObserver' in window) new ResizeObserver(place).observe(list);
        if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(place);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Accordion: data-glass-accordion="single" keeps one item open at a time
     ------------------------------------------------------------------------ */
  function initAccordions(scope) {
    $$('[data-glass-accordion]', scope).forEach(function (group) {
      once(group, 'accordion', function () {
        var single = group.getAttribute('data-glass-accordion') === 'single';
        var triggers = $$('.glass-accordion-trigger', group);

        function setOpen(trigger, open) {
          trigger.setAttribute('aria-expanded', String(open));
          var panel = doc.getElementById(trigger.getAttribute('aria-controls'));
          if (panel) panel.inert = !open; // closed content cannot take focus
        }

        triggers.forEach(function (trigger) {
          setOpen(trigger, trigger.getAttribute('aria-expanded') === 'true');
        });

        group.addEventListener('click', function (event) {
          var trigger = event.target.closest('.glass-accordion-trigger');
          if (!trigger || !group.contains(trigger)) return;
          var willOpen = trigger.getAttribute('aria-expanded') !== 'true';
          if (single && willOpen) {
            triggers.forEach(function (other) {
              if (other !== trigger) setOpen(other, false);
            });
          }
          setOpen(trigger, willOpen);
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Start
     ------------------------------------------------------------------------ */
  var listenersReady = false;

  function init(scope) {
    var area = scope || doc;
    initReveal(area);
    initTabs(area);
    initAccordions(area);

    if (!listenersReady) {
      listenersReady = true;
      initTheme();
      initSpotlight();
    }
  }

  window.Glass = { version: '1.0.0-lite', init: init, theme: theme };

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', function () { init(); });
  else init();
})();
