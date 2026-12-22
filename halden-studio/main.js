/**
 * Halden Studio — Shared site interactions
 * No dependencies. Progressive enhancement only.
 */
(() => {
  'use strict';

  const prefersReducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── 1. Navigation scroll state ────────────────────────────── */
  const nav = document.getElementById('nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ── 2. Mobile drawer ──────────────────────────────────────── */
  const toggle = document.getElementById('navToggle');
  const drawer = document.getElementById('mobileMenu');
  if (toggle && drawer) {
    const drawerLinks = drawer.querySelectorAll('.drawer__link, .drawer__cta');

    const setDrawer = (open) => {
      drawer.classList.toggle('is-open', open);
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      drawer.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    toggle.addEventListener('click', () =>
      setDrawer(!drawer.classList.contains('is-open'))
    );
    drawerLinks.forEach((l) => l.addEventListener('click', () => setDrawer(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawer(false);
        toggle.focus();
      }
    });
  }

  /* ── 3. Scroll reveals ─────────────────────────────────────── */
  const revealEls = document.querySelectorAll('[data-reveal]');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const revealIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            revealIO.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    revealEls.forEach((el) => revealIO.observe(el));
  }

  /* ── 4. Scroll-spy (active nav link) ───────────────────────── */
  const sections = [
    { id: 'top',      el: document.getElementById('top') },
    { id: 'about',    el: document.getElementById('about') },
    { id: 'services', el: document.getElementById('services') },
    { id: 'work',     el: document.getElementById('work') },
    { id: 'approach', el: document.getElementById('approach') },
    { id: 'why',      el: document.getElementById('why') },
    { id: 'contact',  el: document.getElementById('contact') },
  ].filter((s) => s.el);

  const navLinks = document.querySelectorAll('.nav__link[data-spy]');
  const setActive = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.spy === id);
    });
  };

  if ('IntersectionObserver' in window && navLinks.length && sections.length) {
    const spyIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach((s) => spyIO.observe(s.el));
  }

  /* ── 5. Selected Work category filters (work.html) ─────────── */
  const filterBtns = Array.from(document.querySelectorAll('.work-filter[data-filter]'));
  const workCards = Array.from(document.querySelectorAll('.work-card[data-category]'));
  const emptyState = document.getElementById('workGridEmpty');

  if (filterBtns.length && workCards.length) {
    const applyFilter = (category) => {
      let visibleCount = 0;

      workCards.forEach((card) => {
        const match = category === 'all' || card.dataset.category === category;
        card.hidden = !match;
        if (match) {
          visibleCount += 1;
          card.classList.add('in');
        }
      });

      filterBtns.forEach((btn) => {
        const active = btn.dataset.filter === category;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'all'));
    });
  }

  /* ── 6. Footer year ────────────────────────────────────────── */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ── 7. Smooth anchor scrolling with nav offset ────────────── */
  if (!prefersReducedMotion) {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.getElementById(href.slice(1));
        if (!target) return;
        e.preventDefault();
        const navH = nav ? nav.offsetHeight : 0;
        const y = target.getBoundingClientRect().top + window.scrollY - navH + 1;
        window.scrollTo({ top: y, behavior: 'smooth' });
        history.pushState(null, '', href);
      });
    });
  }
})();
