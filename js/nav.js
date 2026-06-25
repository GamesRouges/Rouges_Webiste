/* ============================================================
   NAV.JS — Navigation behaviour:
     1. Scroll listener → adds .nav--scrolled class to darken bg
     2. Hamburger toggle → opens/closes the mobile drawer
     3. Drawer link clicks → close the drawer automatically
     4. Active section tracking → highlights current nav link
   ============================================================ */

(function () {
  'use strict';

  /* ── Element references ─────────────────────────────────── */

  const nav        = document.getElementById('nav');
  const hamburger  = document.getElementById('hamburger');
  const navDrawer  = document.getElementById('navDrawer');
  const navLinks   = document.querySelectorAll('.nav__link');
  const drawerLinks= document.querySelectorAll('.nav__drawer-link');
  const sections   = document.querySelectorAll('section[id]');


  /* ── 1. Scroll → darken nav background ──────────────────── */

  /**
   * Adds .nav--scrolled to the <nav> once the user scrolls past
   * 40px, which triggers the frosted-glass background via CSS.
   * We throttle with requestAnimationFrame for performance.
   */
  let lastScrollY = 0;
  let rafPending  = false;

  function updateNavBackground() {
    if (window.scrollY > 40) {
      nav.classList.add('nav--scrolled');
    } else {
      nav.classList.remove('nav--scrolled');
    }
    rafPending = false;
  }

  window.addEventListener('scroll', function () {
    lastScrollY = window.scrollY;
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateNavBackground);
    }
  }, { passive: true });

  /* Run once on load in case the page starts scrolled */
  updateNavBackground();


  /* ── 2. Hamburger → toggle mobile drawer ─────────────────── */

  /**
   * Clicking the hamburger button:
   *   - Toggles .is-open on the hamburger icon (triggers X animation)
   *   - Toggles .is-open on the drawer (slides it down via max-height)
   *   - Updates aria-expanded and aria-hidden for accessibility
   */
  function openDrawer() {
    hamburger.classList.add('is-open');
    navDrawer.classList.add('is-open');
    hamburger.setAttribute('aria-expanded', 'true');
    navDrawer.setAttribute('aria-hidden', 'false');
    /* Prevent body scroll while drawer is open */
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    hamburger.classList.remove('is-open');
    navDrawer.classList.remove('is-open');
    hamburger.setAttribute('aria-expanded', 'false');
    navDrawer.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    const isOpen = hamburger.classList.contains('is-open');
    if (isOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });


  /* ── 3. Drawer links → close drawer on click ─────────────── */

  /**
   * When any mobile drawer link is clicked, close the drawer.
   * The smooth-scroll to the section is handled natively by
   * scroll-behavior: smooth on the html element (in reset.css).
   */
  drawerLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      closeDrawer();
    });
  });


  /* ── 4. Close drawer on outside click ────────────────────── */

  /**
   * If the user taps anywhere outside the nav while the drawer
   * is open, close it. This improves UX on mobile.
   */
  document.addEventListener('click', function (e) {
    const drawerIsOpen = navDrawer.classList.contains('is-open');
    if (drawerIsOpen && !nav.contains(e.target)) {
      closeDrawer();
    }
  });


  /* ── 5. Active section tracking via IntersectionObserver ─── */

  /**
   * Watches which section is currently in view and adds
   * .is-active to the corresponding desktop nav link.
   * This gives the user a subtle indication of their position
   * on the page.
   */
  const navMap = {};
  navLinks.forEach(function (link) {
    /* Extract section id from the href, e.g. "#games" → "games" */
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) {
      navMap[href.slice(1)] = link;
    }
  });

  let currentSection = '';

  const sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        const id = entry.target.id;

        /* Remove active class from previous link */
        if (currentSection && navMap[currentSection]) {
          navMap[currentSection].style.color = '';
        }

        /* Add active style to current link */
        currentSection = id;
        if (navMap[id]) {
          navMap[id].style.color = 'var(--clr-white)';
        }
      }
    });
  }, {
    /* Trigger when section enters the top 30% of the viewport */
    rootMargin: '-20% 0px -70% 0px',
    threshold: 0
  });

  sections.forEach(function (section) {
    sectionObserver.observe(section);
  });


  /* ── 6. Smooth scroll for all anchor links ────────────────── */

  /**
   * Polyfill for browsers that don't support scroll-behavior: smooth.
   * Intercepts clicks on hash links and manually scrolls, accounting
   * for the fixed nav height so content isn't hidden behind the bar.
   */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const navHeight = parseInt(
        getComputedStyle(document.documentElement)
          .getPropertyValue('--nav-height') || '70'
      );

      /* scrollTo with offset for the fixed nav */
      const targetTop = target.getBoundingClientRect().top
                      + window.scrollY
                      - navHeight
                      - 16; /* extra 16px breathing room */

      window.scrollTo({ top: targetTop, behavior: 'smooth' });
    });
  });

})(); /* End IIFE — keeps all variables out of global scope */
