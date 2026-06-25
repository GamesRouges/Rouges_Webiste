/* ============================================================
   SCROLL-REVEAL.JS — IntersectionObserver-based reveal system.

   How it works:
     1. On load, all elements with .reveal-up / .reveal-left /
        .reveal-right are invisible (handled by animations.css).
     2. This script creates an IntersectionObserver that watches
        every such element.
     3. When an element enters the viewport, .is-visible is added
        which triggers the CSS transition and animates it in.
     4. Once revealed, the element is unobserved (won't re-trigger).
   ============================================================ */

(function () {
  'use strict';

  /* ── Early exit if browser doesn't support IntersectionObserver ── */
  /*    (very old browsers — just show everything immediately)        */
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right')
      .forEach(function (el) {
        el.classList.add('is-visible');
      });
    return;
  }


  /* ── Observer configuration ─────────────────────────────── */

  /**
   * rootMargin: '0px 0px -80px 0px'
   *   Trigger slightly BEFORE the element fully enters the viewport
   *   (80px before the bottom edge). This makes the reveal feel
   *   natural — elements appear just as you're about to see them,
   *   not only when fully visible.
   *
   * threshold: 0.1
   *   Fire the callback when at least 10% of the element is visible.
   *   Prevents very tall elements (like section headers) from being
   *   missed on small screens.
   */
  const observerOptions = {
    root: null,              /* Observe relative to the browser viewport */
    rootMargin: '0px 0px -80px 0px',
    threshold: 0.1
  };


  /* ── Callback — fires when element visibility changes ───── */

  function handleIntersection(entries, observer) {
    entries.forEach(function (entry) {
      /* Only care about elements entering the viewport */
      if (!entry.isIntersecting) return;

      const el = entry.target;

      /* Add .is-visible → CSS transitions kick in */
      el.classList.add('is-visible');

      /* Stop watching this element — it's already revealed */
      observer.unobserve(el);
    });
  }


  /* ── Create observer and attach to all reveal elements ───── */

  const revealObserver = new IntersectionObserver(
    handleIntersection,
    observerOptions
  );

  /* Select every element that should animate in on scroll */
  const revealTargets = document.querySelectorAll(
    '.reveal-up, .reveal-left, .reveal-right'
  );

  revealTargets.forEach(function (el) {
    revealObserver.observe(el);
  });


  /* ── Special case: hero elements animate on load, not scroll ──
     Hero section elements (.hero__eyebrow, .hero__line, etc.)
     use CSS keyframe animations triggered on page load, not by
     IntersectionObserver. We immediately mark them visible so
     their CSS-only animation runs without interference.
   ───────────────────────────────────────────────────────────── */
  document.querySelectorAll('.hero .reveal-up').forEach(function (el) {
    /* Hero elements animate via CSS @keyframes (animations.css)
       so we remove the reveal classes to avoid conflicts */
    el.classList.remove('reveal-up');
  });


  /* ── Stagger helper for grids ─────────────────────────────── */

  /**
   * For grid children that have --delay set as an inline style,
   * this just ensures the IntersectionObserver fires correctly.
   * The actual stagger timing comes from the CSS --delay variable
   * set in index.html (e.g. style="--delay:0.1s").
   *
   * No extra JS needed — CSS handles the stagger via:
   *   transition-delay: var(--delay, 0s);
   */


  /* ── Recalculate on window resize ─────────────────────────── */

  /**
   * On very large resize events (e.g. rotating a tablet),
   * elements above the fold may now need to be re-evaluated.
   * We use a simple debounce to avoid firing on every pixel
   * of a resize drag.
   */
  let resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      /* Re-observe any elements still hidden after resize */
      document.querySelectorAll(
        '.reveal-up:not(.is-visible), .reveal-left:not(.is-visible), .reveal-right:not(.is-visible)'
      ).forEach(function (el) {
        revealObserver.observe(el);
      });
    }, 250);
  });

})(); /* End IIFE */
