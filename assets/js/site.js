/* dbontr.github.io — renders every page from data/*.json and the LaTeX build output. */
(() => {
  'use strict';

  const pageKey = document.body.dataset.page || 'home';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v = '') => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;');

  const safeURL = (value = '') => {
    const raw = String(value).trim();
    if (!raw) return '';
    if (/^[^\s@/]+@[^\s@]+\.[^\s@]+$/.test(raw)) return `mailto:${raw}`;
    try {
      const url = new URL(raw, location.href);
      return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : '';
    } catch { return ''; }
  };
  const isExternal = href => /^https?:/.test(href) && !href.startsWith(location.origin);
  const extAttrs = href => isExternal(href) ? ' target="_blank" rel="noopener"' : '';

  const cache = new Map();
  const getJSON = (path, optional = false) => {
    if (!cache.has(path)) {
      cache.set(path, fetch(path, { cache: 'no-cache' }).then(r => {
        if (r.ok) return r.json();
        if (optional) return null;
        throw new Error(`${path}: ${r.status}`);
      }));
    }
    return cache.get(path);
  };
  const getText = path => fetch(path, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.text(); });

  /* ---------- Work model ---------- */

  async function loadCompendium() {
    const [curated, built, projects] = await Promise.all([
      getJSON('data/compendium.json'),
      getJSON('data/compendium-tex.json', true),
      getJSON('data/projects.json')
    ]);
    const research = new Map((projects?.items || []).map(p => [p.id, p]));
    const items = [];

    (built?.items || []).forEach(t => items.push({
      kind: 'tex', id: t.id, title: t.title, summary: t.summary, subject: t.subject,
      date: String(t.date || ''), pdf: t.pdf, html: t.html, abstract: t.abstract, subtitle: t.subtitle,
      image: t.image, imageAlt: t.imageAlt, imageCaption: t.imageCaption
    }));

    (curated?.items || []).forEach(c => {
      if (c.kind === 'research') {
        const p = research.get(c.id);
        if (!p) return;
        items.push({ ...c, title: c.title || p.title, summary: c.summary || p.subtitle || p.summary, research: p, year: c.year || p.year });
      }
    });

    items.forEach((it, i) => { it.order = i; it.date = String(it.date || ''); });
    items.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);
    items.forEach((it, i) => {
      it.number = i + 1;
      it.href = `entry.html?id=${encodeURIComponent(it.id)}`;
      it.yearLabel = it.year || it.date.slice(0, 4);
    });
    return { items, subjects: curated?.subjects || [] };
  }

  /* ---------- Chrome ---------- */

  function renderChrome(site) {
    const nav = site.navigation || [];
    const current = pageKey === 'entry' ? 'work' : pageKey;
    $('#site-header').innerHTML = `
      <header class="site-header"><div class="shell">
        <span class="wordmark">${esc(site.name)}</span>
        <nav class="site-nav" aria-label="Primary">${nav.map(n => `<a href="${esc(n.href)}"${n.key === current ? ' aria-current="page"' : ''}>${esc(n.label)}</a>`).join('')}</nav>
      </div></header>`;
    $('#site-footer').innerHTML = `
      <footer class="site-footer"><div class="shell">© ${new Date().getFullYear()} ${esc(site.name)}</div></footer>`;
  }

  function setMeta(page, overrides = {}) {
    const title = overrides.title || page?.browserTitle;
    if (title) document.title = title;
    const d = overrides.description || page?.description;
    if (d) $('#meta-description')?.setAttribute('content', d);
    const c = overrides.canonical || page?.canonical;
    if (c) $('#canonical-url')?.setAttribute('href', c);
  }

  /* ---------- Shared pieces ---------- */

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const longDate = it => {
    const m = /^(\d{4})-(\d{2})/.exec(it.date || '');
    return m ? `${MONTHS[+m[2] - 1]} ${m[1]}` : (it.yearLabel || '');
  };

  function entryList(items) {
    return `<ol class="entries">${items.map(it => `
      <li data-subject="${esc(it.subject)}">
        <a class="t" href="${esc(it.href)}">${esc(it.title)}</a>
        <span class="d">${esc(it.yearLabel)}</span>
        ${it.summary ? `<span class="s">${esc(it.summary)}</span>` : ''}
      </li>`).join('')}</ol>`;
  }

  /* ---------- Work index ---------- */

  function renderWork(page, comp) {
    const present = new Set(comp.items.map(i => i.subject));
    const subjects = comp.subjects.filter(s => present.has(s));
    $('#main').innerHTML = `
      <div class="shell">
        <h1 class="visually-hidden">${esc(page.heading || 'Work')}</h1>
        <section>
          ${subjects.length > 1 ? `<div class="filters" role="group" aria-label="Filter by subject">
            <button type="button" data-filter="" aria-pressed="true">All</button>
            ${subjects.map(s => `<button type="button" data-filter="${esc(s)}" aria-pressed="false">${esc(s)}</button>`).join('')}
          </div>` : ''}
          ${entryList([...comp.items].reverse())}
        </section>
      </div>`;

    const buttons = $$('.filters button');
    const apply = value => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === value)));
      $$('.entries li').forEach(li => { li.hidden = !!value && li.dataset.subject !== value; });
    };
    buttons.forEach(b => b.addEventListener('click', () => {
      apply(b.dataset.filter);
      const u = new URL(location.href);
      b.dataset.filter ? u.searchParams.set('subject', b.dataset.filter) : u.searchParams.delete('subject');
      history.replaceState(null, '', u);
    }));
    const initial = new URLSearchParams(location.search).get('subject');
    if (initial && subjects.includes(initial)) apply(initial);
  }

  /* ---------- Entry ---------- */

  function articleHead(it, site, links = '', lead = null) {
    const img = lead && safeURL(lead.src || '');
    return `
      <a class="back" href="work.html">← Work</a>
      ${img ? `<figure class="lead-figure"><img src="${esc(img)}" alt="${esc(lead.alt || '')}">${lead.caption ? `<figcaption>${esc(lead.caption)}</figcaption>` : ''}</figure>` : ''}
      <header class="article-head">
        <h1>${esc(it.title)}</h1>
        ${it.subtitle ? `<p class="subtitle">${esc(it.subtitle)}</p>` : ''}
        <p class="meta">${esc(site.name || '')} · ${esc(longDate(it))}${links ? ` · ${links}` : ''}</p>
      </header>`;
  }

  function entryEnd(it, comp) {
    const i = comp.items.indexOf(it);
    const prev = comp.items[i - 1];
    const next = comp.items[i + 1];
    return `<nav class="article-end" aria-label="Neighbouring entries">
      ${prev ? `<a href="${esc(prev.href)}">← ${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a href="${esc(next.href)}">${esc(next.title)} →</a>` : ''}
    </nav>`;
  }

  async function renderTexEntry(it, comp, site) {
    const links = [
      it.pdf ? `<a href="${esc(it.pdf)}">PDF</a>` : '',
      it.source ? `<a href="${esc(it.source)}">LaTeX source</a>` : ''
    ].filter(Boolean).join(' · ');
    const body = await getText(it.html);
    $('#main').innerHTML = `
      <article class="shell article">
        ${articleHead(it, site, links, it.image ? { src: it.image, alt: it.imageAlt, caption: it.imageCaption } : null)}
        ${it.abstract ? `<div class="abstract"><b class="abstract-title">Abstract.</b> ${it.abstract}</div>` : ''}
        <div class="article-body prose">${body}</div>
        ${entryEnd(it, comp)}
      </article>`;
    await typeset($('#main'));
  }

  function renderResearchEntry(it, comp, site, publications) {
    const p = it.research;
    const figure = f => {
      const src = safeURL(f?.src || '');
      return src ? `<figure><img src="${esc(src)}" alt="${esc(f.alt || '')}" loading="lazy" decoding="async">${f.caption ? `<figcaption>${esc(f.caption)}</figcaption>` : ''}</figure>` : '';
    };
    const table = m => Array.isArray(m) && m.length ? `<table class="booktabs">
      <thead><tr><th>Measure</th><th class="num">Value</th></tr></thead>
      <tbody>${m.map(x => `<tr><td>${esc(x.label)}${x.note ? `<br><small>${esc(x.note)}</small>` : ''}</td><td class="num">${esc(x.value)}</td></tr>`).join('')}</tbody>
    </table>` : '';
    const sections = (p.sections || []).map((s, i) => `
      <section>
        <h2><span class="header-section-number">${i + 1}</span>${esc(s.heading)}</h2>
        ${(s.paragraphs || []).map(t => `<p>${esc(t)}</p>`).join('')}
        ${table(s.metrics)}
        ${(s.items || []).length ? `<ul>${s.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${(s.figures || []).map(figure).join('')}
      </section>`).join('');
    const related = (publications?.items || []).filter(x => (p.relatedPublications || []).includes(x.id));
    const linkLabels = { code: 'Code', external: 'Project page', publication: 'Publications' };
    const links = Object.entries(p.links || {}).map(([k, v]) => { const h = safeURL(v); return h ? `<a href="${esc(h)}"${extAttrs(h)}>${esc(linkLabels[k] || k)}</a>` : ''; }).filter(Boolean).join(' · ');
    const visual = safeURL(p.visual || '');
    const n = (p.sections || []).length;

    $('#main').innerHTML = `
      <article class="shell article">
        ${articleHead({ ...it, subtitle: p.subtitle }, site, links, visual ? { src: visual, alt: p.visualAlt, caption: p.visualCaption } : null)}
        <div class="article-body prose">
          ${(p.overview || []).map(t => `<p>${esc(t)}</p>`).join('')}
          ${sections}
          ${related.length ? `<section><h2><span class="header-section-number">${n + 1}</span>Related papers</h2>${bibliography(related, site.name)}</section>` : ''}
        </div>
        ${entryEnd(it, comp)}
      </article>`;
  }

  async function renderEntry(page, comp, site, publications) {
    const id = new URLSearchParams(location.search).get('id');
    const it = comp.items.find(x => x.id === id || (x.research?.aliases || []).includes(id));
    if (!it) {
      $('#main').innerHTML = `<div class="shell notice"><h1 class="page-title">Not found</h1><p>There is no entry called “${esc(id || '')}”. <a href="work.html">All entries</a>.</p></div>`;
      return;
    }
    setMeta(page, {
      title: `${it.title} — ${site.name || ''}`,
      description: it.summary,
      canonical: `${location.origin}${location.pathname}?id=${encodeURIComponent(it.id)}`
    });
    if (it.kind === 'tex') await renderTexEntry(it, comp, site);
    else renderResearchEntry(it, comp, site, publications);
  }

  /* Math: KaTeX renders the \( \) and \[ \] spans pandoc writes */
  async function typeset(root) {
    if (!window.renderMathInElement) {
      await new Promise(resolve => {
        const done = () => window.renderMathInElement ? resolve() : setTimeout(done, 40);
        done();
        setTimeout(resolve, 4000);
      });
    }
    window.renderMathInElement?.(root, {
      delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }, { left: '$$', right: '$$', display: true }],
      throwOnError: false
    });
  }

  /* ---------- Bibliography (plain style) ---------- */

  function bibliography(pubs, me = '') {
    return `<ol class="biblio">${pubs.map((p, i) => {
      const doi = safeURL(p.links?.doi || '');
      const url = safeURL(p.links?.url || '');
      const authors = esc(p.authors || '').replace(esc(me), `<b>${esc(me)}</b>`);
      const where = [p.venue ? `<i>${esc(p.venue)}</i>` : '', p.location, p.date || p.year].filter(Boolean).map((x, j) => j ? esc(x) : x).join(', ');
      const doiText = doi ? doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '') : '';
      return `<li><span class="n">[${i + 1}]</span><span>${authors}. ${esc(p.title)}. ${where}.${p.type ? ` ${esc(p.type)}.` : ''}${p.award ? ` ${esc(p.award)}.` : ''}${doi ? ` doi: <a href="${esc(doi)}"${extAttrs(doi)}>${esc(doiText)}</a>` : url ? ` <a href="${esc(url)}"${extAttrs(url)}>${esc(url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>` : ''}</span></li>`;
    }).join('')}</ol>`;
  }

  /* ---------- About ---------- */

  function renderAbout(page, profile, links, publications) {
    const s = page.sections || {};
    const items = links?.items || [];
    const me = profile.name || '';
    const blocks = [];
    const add = (key, title, html) => { if (html) blocks.push({ key, title, html }); };

    const contact = items.map(o => { const h = safeURL(o.url); return h ? `<dt>${esc(o.label)}</dt><dd><a href="${esc(h)}"${extAttrs(h)}>${esc(o.detail || o.url)}</a></dd>` : ''; }).join('')
      + (page.location ? `<dt>Location</dt><dd>${esc(page.location)}</dd>` : '');
    add('contact', s.contact || 'Contact', contact ? `<dl class="kv">${contact}</dl>` : '');
    add('education', s.education || 'Education', (profile.education || []).map(e => `
      <div class="record"><div class="record-head"><strong>${esc(e.institution)}</strong><span>${esc(e.status || '')}</span></div>
      <div class="role">${esc(e.program || '')}${e.detail ? `, ${esc(e.detail.toLowerCase())}` : ''}</div></div>`).join(''));
    add('publications', s.publications || 'Publications', (publications?.items || []).length ? bibliography(publications.items, me) : '');

    $('#main').innerHTML = `
      <div class="shell">
        <header class="maketitle">
          <h1>${esc(profile.name || '')}</h1>
          <p class="affil">${esc(page.affiliation || '')}</p>
        </header>
        <p class="intro">${esc(profile.bio || '')}</p>
        ${blocks.map(b => `<section class="sec" id="${b.key}" aria-labelledby="${b.key}-h"><h2 id="${b.key}-h">${esc(b.title)}</h2>${b.html}</section>`).join('')}
      </div>`;
  }

  /* ---------- Boot ---------- */

  async function boot() {
    try {
      const siteData = await getJSON('data/site.json');
      const site = siteData.site || {};
      const page = { ...(siteData.pages?.[pageKey] || {}) };
      renderChrome(site);
      setMeta(page);
      if (pageKey === 'about') {
        const [profile, links, publications] = await Promise.all([getJSON('data/profile.json'), getJSON('data/links.json'), getJSON('data/publications.json')]);
        renderAbout({ affiliation: site.affiliation, ...page }, profile, links, publications);
      } else {
        const comp = await loadCompendium();
        if (pageKey === 'work') renderWork(page, comp);
        else await renderEntry(page, comp, site, await getJSON('data/publications.json'));
      }
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    } catch (err) {
      console.error(err);
      $('#main').innerHTML = '<div class="shell notice"><h1 class="page-title">Something did not load</h1><p>The page content could not be read. Refreshing usually fixes it.</p></div>';
    }
  }

  boot();
})();
