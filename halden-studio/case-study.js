/**
 * HALDEN STUDIO — Case study renderer
 *
 * Reads ?project=slug from the URL, looks up the project in
 * window.HALDEN_PROJECTS, and populates the case study template.
 * Handles not-found and no-param states gracefully.
 *
 * URL routing note:
 *   In production, configure server rewrites so /work/<slug> maps
 *   to /case-study.html?project=<slug>. See integration notes.
 */
(function () {
  'use strict';

  const PROJECTS = window.HALDEN_PROJECTS || {};
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('project');

  const elContent   = document.getElementById('csContent');
  const elError     = document.getElementById('csError');
  const elDirectory = document.getElementById('csDirectory');

  /* ── No param → show directory ─────────────────────────── */
  if (!slug) {
    elDirectory.hidden = false;
    const list = document.getElementById('csDirectoryList');
    Object.values(PROJECTS).forEach((p) => {
      const a = document.createElement('a');
      a.href = `case-study.html?project=${encodeURIComponent(p.slug)}`;
      a.className = 'cs-directory__link';
      a.innerHTML = `
        <span class="cs-directory__name">${escapeHtml(p.name)}</span>
        <span class="cs-directory__cat">${escapeHtml(p.categoryLabel)}</span>
      `;
      list.appendChild(a);
    });
    return;
  }

  /* ── Unknown slug → show not-found ─────────────────────── */
  const project = Object.prototype.hasOwnProperty.call(PROJECTS, slug) ? PROJECTS[slug] : null;
  if (!project) {
    elError.hidden = false;
    return;
  }

  /* ── Valid project → render ────────────────────────────── */
  elContent.hidden = false;
  document.body.dataset.projectType = project.type;
  render(project);
  updateMeta(project);
  renderPrevNext(project);
  renderRelated(project);
  initTocSpy();

  /* ────────────────────────────────────────────────────────
     Rendering helpers
     ──────────────────────────────────────────────────────── */

  function render(p) {
    /* Kicker — category label */
    document.getElementById('csKicker').textContent = p.categoryLabel;

    /* Badge — demonstration vs client */
    const badge = document.getElementById('csBadge');
    badge.hidden = false;
    if (p.type === 'demonstration') {
      badge.className = 'cs-badge cs-badge--demo';
      badge.textContent = 'Demonstration Project';
    } else {
      badge.className = 'cs-badge cs-badge--client';
      badge.textContent = 'Client Project';
    }

    /* Simple text fills */
    document.querySelectorAll('[data-cs-fill]').forEach((el) => {
      const field = el.dataset.csFill;
      const value = p[field];
      if (Array.isArray(value)) {
        el.innerHTML = '';
        value.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = item;
          el.appendChild(li);
        });
      } else if (typeof value === 'string') {
        el.textContent = value;
      }
    });

    /* Hero image */
    const hero = document.getElementById('csHeroImage');
    hero.src = safeUrl(p.heroImage);
    hero.alt = p.heroAlt || '';

    /* Meta row */
    const meta = document.getElementById('csMeta');
    meta.innerHTML = '';
    [
      { label: 'Industry', value: p.industry },
      { label: 'Category', value: p.categoryLabel },
      { label: 'Year',     value: p.year },
      { label: 'Type',     value: p.type === 'demonstration' ? 'Demonstration Concept' : 'Client Project' },
    ].forEach((item) => {
      const wrap = document.createElement('div');
      wrap.className = 'cs-hero__meta-item';
      wrap.innerHTML = `<dt class="cs-hero__meta-label">${escapeHtml(item.label)}</dt><dd class="cs-hero__meta-value">${escapeHtml(item.value || '')}</dd>`;
      meta.appendChild(wrap);
    });

    /* Type note */
    const typeNote = document.getElementById('csTypeNote');
    if (typeNote && p.type === 'demonstration') {
      typeNote.hidden = false;
      typeNote.innerHTML = `<p><strong>Demonstration concept:</strong> This case study illustrates Halden Studio’s approach to strategy, design, and engineering through a representative scenario rather than a live client engagement.</p>`;
    }

    /* Live URL */
    const live = document.getElementById('csLive');
    if (live) {
      live.hidden = false;
      const verifiedLiveUrl = safeUrl(p.liveUrl);
      if (verifiedLiveUrl) {
        live.innerHTML = `<span class="cs-live__label">Live URL</span><span class="cs-live__value"><a href="${escapeHtml(verifiedLiveUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(verifiedLiveUrl)}</a></span>`;
      } else {
        live.innerHTML = `<span class="cs-live__label">Status</span><span class="cs-live__value cs-live__value--muted">Demonstration concept — no public URL</span>`;
      }
    }

    /* Screenshots */
    const shots = document.getElementById('csScreenshots');
    if (shots && Array.isArray(p.screenshots)) {
      shots.innerHTML = '';
      p.screenshots.forEach((s) => {
        const imgUrl = safeUrl(s.src);
        if (!imgUrl) return;
        const fig = document.createElement('figure');
        fig.className = 'cs-screenshot';
        fig.innerHTML = `
          <div class="cs-screenshot__img"><img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(s.alt || '')}" loading="lazy" decoding="async" /></div>
          <figcaption>${escapeHtml(s.caption || '')}</figcaption>
        `;
        shots.appendChild(fig);
      });
    }
  }

  function updateMeta(p) {
    document.title = `${p.name} — Case Study — Halden Studio®`;
    const desc = document.querySelector('meta[name="description"]');
    if (desc && p.summary) desc.setAttribute('content', p.summary);
  }

  function renderPrevNext(p) {
    const container = document.getElementById('csPrevNext');
    if (!container) return;
    const keys = Object.keys(PROJECTS);
    const idx = keys.indexOf(p.slug);
    if (idx === -1) return;

    const prev = PROJECTS[keys[(idx - 1 + keys.length) % keys.length]];
    const next = PROJECTS[keys[(idx + 1) % keys.length]];

    container.innerHTML = `
      <a class="cs-prevnext__link" href="case-study.html?project=${encodeURIComponent(prev.slug)}">
        <span class="cs-prevnext__label">← Previous Project</span>
        <span class="cs-prevnext__title">${escapeHtml(prev.name)}</span>
        <span class="cs-prevnext__cat">${escapeHtml(prev.categoryLabel)}</span>
      </a>
      <a class="cs-prevnext__link cs-prevnext__link--next" href="case-study.html?project=${encodeURIComponent(next.slug)}">
        <span class="cs-prevnext__label">Next Project →</span>
        <span class="cs-prevnext__title">${escapeHtml(next.name)}</span>
        <span class="cs-prevnext__cat">${escapeHtml(next.categoryLabel)}</span>
      </a>
    `;
  }

  function renderRelated(p) {
    const container = document.getElementById('csRelated');
    if (!container) return;
    const relatedSlugs = Array.isArray(p.relatedProjects) && p.relatedProjects.length
      ? p.relatedProjects
      : Object.keys(PROJECTS).filter((k) => k !== p.slug).slice(0, 2);

    container.innerHTML = '';
    relatedSlugs.forEach((rSlug) => {
      const rp = Object.prototype.hasOwnProperty.call(PROJECTS, rSlug) ? PROJECTS[rSlug] : null;
      if (!rp) return;
      const a = document.createElement('a');
      a.className = 'cs-related__card';
      a.href = `case-study.html?project=${encodeURIComponent(rp.slug)}`;
      a.innerHTML = `
        <div class="cs-related__media">
          <img src="${escapeHtml(safeUrl(rp.heroImage))}" alt="${escapeHtml(rp.heroAlt || rp.name)}" loading="lazy" decoding="async" />
        </div>
        <span class="cs-related__cat">${escapeHtml(rp.categoryLabel)}</span>
        <h3 class="cs-related__title">${escapeHtml(rp.name)}</h3>
        <p class="cs-related__desc">${escapeHtml(rp.summary || '')}</p>
      `;
      container.appendChild(a);
    });
  }

  function initTocSpy() {
    const links = Array.from(document.querySelectorAll('.cs-toc__link'));
    if (!links.length || !('IntersectionObserver' in window)) return;
    const map = new Map(links.map((l) => [l.getAttribute('href')?.slice(1), l]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((l) => l.classList.remove('is-active'));
        const active = map.get(entry.target.id);
        if (active) active.classList.add('is-active');
      });
    }, { rootMargin: '-20% 0px -65% 0px' });

    document.querySelectorAll('.cs-section').forEach((sec) => io.observe(sec));
  }

  function safeUrl(value) {
    if (!value || typeof value !== 'string') return '';
    try {
      const parsed = new URL(value, window.location.origin);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
    } catch {
      return '';
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }
})();
