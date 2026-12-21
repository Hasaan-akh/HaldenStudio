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
  const project = PROJECTS[slug];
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
    hero.src = p.heroImage;
    hero.alt = p.heroAlt;

    /* Meta row */
    const meta = document.getElementById('csMeta');
    meta.innerHTML = '';
    [
      { label: 'Industry', value: p.industry },
      { label: 'Category', value: p.categoryLabel },
      { label: 'Year',     value: p.year },
      { label: 'Type',     value: p.type ===
