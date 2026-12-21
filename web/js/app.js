// Quion suite launcher. Everything about the apps comes from ../apps/registry.js.

const root = document.documentElement;
const $ = (id) => document.getElementById(id);
const isDesktop = Boolean(window.__TAURI__ || window.__TAURI_INTERNALS__);
const THEME_KEY = 'quion.theme';

// How each registry status reads and what its action is called.
const STATUS = {
  live: { label: 'Live', action: 'Open' },
  source: { label: 'Source only', action: 'View source' },
  planned: { label: 'Planned', action: null },
};

let apps = [];
let rows = [];
let selected = 0;

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v != null && v !== false) el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.filter((k) => k != null));
  return el;
}

const httpsUrl = (v) => {
  try {
    const u = new URL(v);
    return u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
};

// Keep only entries that are enabled, complete and have a real destination.
function normalise(list) {
  const ids = new Set();
  const letters = new Set();
  return (Array.isArray(list) ? list : []).flatMap((a) => {
    if (!a || a.enabled !== true || !STATUS[a.status] || !a.id || !a.letter || !a.name) return [];
    const letter = String(a.letter).toUpperCase();
    if (ids.has(a.id) || letters.has(letter)) return [];
    let target = null;
    if (a.status === 'live') target = (isDesktop && httpsUrl(a.desktop?.url)) || httpsUrl(a.webUrl);
    if (a.status === 'source') target = httpsUrl(a.sourceUrl);
    if (a.status !== 'planned' && !target) return []; // never show a link that goes nowhere
    ids.add(a.id);
    letters.add(letter);
    return [{ ...a, letter, target }];
  });
}

/* Theme */

const theme = () => (root.dataset.theme === 'paper' ? 'paper' : 'ink');

function setTheme(t) {
  if (t !== 'ink' && t !== 'paper') return;
  root.dataset.theme = t;
  try { localStorage.setItem(THEME_KEY, t); } catch { /* storage blocked: session only */ }
  syncTheme();
}

function syncTheme() {
  document.querySelectorAll('[data-theme-set]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.themeSet === theme()));
  });
  renderReadout();
}

/* Launch */

function openUrl(url) {
  const opener = window.__TAURI__?.opener;
  if (isDesktop && opener?.openUrl) return opener.openUrl(url);
  window.location.assign(url);
}

function launch(i) {
  const app = apps[i];
  if (!app) return;
  select(i);
  if (app.target) openUrl(app.target);
}

/* Render */

function renderRow(app, i) {
  const st = STATUS[app.status];
  const el = h(
    app.target ? 'a' : 'div',
    {
      class: 'app',
      href: app.target,
      tabindex: app.target ? null : '0',
      'aria-disabled': app.target ? null : 'true',
      'aria-keyshortcuts': `${app.letter} ${i + 1}`,
      'data-status': app.status,
    },
    h('span', { class: 'app-key', 'aria-hidden': 'true' }, h('kbd', {}, app.letter), h('kbd', {}, String(i + 1))),
    app.mark ? h('img', { class: 'app-mark', src: app.mark, alt: '', width: '72', height: '72' }) : h('span', { class: 'app-mark' }),
    h('span', { class: 'app-body' },
      h('span', { class: 'app-name' }, app.name),
      app.role ? h('span', { class: 'app-role' }, app.role) : null,
      app.blurb ? h('span', { class: 'app-blurb' }, app.blurb) : null),
    h('span', { class: 'app-end' },
      h('span', { class: 'app-status' }, st.label),
      h('span', { class: 'app-action' }, st.action || 'Not released')),
  );
  if (app.accent) el.style.setProperty('--accent', app.accent);
  el.style.setProperty('--i', i);
  el.addEventListener('pointerenter', () => select(i));
  el.addEventListener('focus', () => select(i));
  el.addEventListener('click', (e) => {
    if (!app.target || !isDesktop) return;
    e.preventDefault();
    openUrl(app.target);
  });
  rows[i] = el;
  return h('li', {}, el);
}

function select(i) {
  if (!apps[i]) return;
  selected = i;
  rows.forEach((r, n) => r.toggleAttribute('data-selected', n === i));
  $('corner').style.setProperty('--accent', apps[i].accent || '');
  renderTrace();
}

function renderTrace() {
  const app = apps[selected];
  const pairs = [
    ['App', app.name],
    ['Key', `${app.letter} or ${selected + 1}`],
    ['Status', STATUS[app.status].label],
    ['Opens', app.target ? app.target.replace(/^https:\/\//, '').replace(/\/$/, '') : 'Nothing yet'],
  ];
  if (app.language) pairs.push(['For', app.language]);
  $('trace').replaceChildren(...pairs.flatMap(([k, v]) => [h('dt', {}, k), h('dd', {}, v)]));
}

function renderReadout() {
  const count = (s) => apps.filter((a) => a.status === s).length;
  const parts = [`${apps.length} ${apps.length === 1 ? 'app' : 'apps'}`];
  for (const s of Object.keys(STATUS)) if (count(s)) parts.push(`${count(s)} ${STATUS[s].label.toLowerCase()}`);
  parts.push(theme() === 'paper' ? 'Paper' : 'Ink', isDesktop ? 'desktop' : 'web');
  $('readout').replaceChildren(...parts.map((p) => h('span', {}, p)));
}

function renderCopy() {
  const or = new Intl.ListFormat('en-GB', { type: 'disjunction' });
  const letters = or.format(apps.map((a) => a.letter));
  const nums = apps.length > 1 ? `1 to ${apps.length}` : '1';
  $('keys').textContent = `Press ${letters}, or ${nums}, to open. Arrows move, Enter opens, T switches Ink and Paper.`;
  const langs = apps.filter((a) => a.language).map((a) => `for ${a.language}`);
  $('legal').textContent = `${langs.length ? `${langs.join(' / ')} \u2014 ` : ''}Quion is not affiliated with Microsoft.`;
}

function fail(message) {
  const el = $('error');
  el.replaceChildren(h('b', {}, 'Error'), ` ${message}`);
  el.hidden = false;
  $('trace').hidden = true;
  $('legal').textContent = 'Quion is not affiliated with Microsoft.';
  renderReadout();
}

/* Command palette */

const palette = $('palette');
const query = $('palette-q');
const list = $('palette-list');
let cmds = [];
let active = 0;

function commands() {
  return [
    ...apps.flatMap((a, i) => (a.target
      ? [{ label: `${a.name}: ${STATUS[a.status].action.toLowerCase()}`, hint: a.letter, run: () => launch(i) }]
      : [])),
    { label: 'Theme: Ink', hint: 'T', run: () => setTheme('ink') },
    { label: 'Theme: Paper', hint: 'T', run: () => setTheme('paper') },
  ];
}

function markActive() {
  [...list.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === active)));
  query.setAttribute('aria-activedescendant', cmds.length ? `cmd-${active}` : '');
  list.children[active]?.scrollIntoView({ block: 'nearest' });
}

function filterCommands() {
  const needle = query.value.trim().toLowerCase();
  cmds = commands().filter((c) => c.label.toLowerCase().includes(needle));
  active = 0;
  list.replaceChildren(...cmds.map((c, i) => {
    const li = h('li', { role: 'option', id: `cmd-${i}` }, h('span', {}, c.label), h('kbd', {}, c.hint));
    li.addEventListener('click', () => runCommand(i));
    li.addEventListener('pointermove', () => { if (active !== i) { active = i; markActive(); } });
    return li;
  }));
  if (!cmds.length) list.append(h('li', { class: 'none' }, 'No matching command'));
  else markActive();
}

function runCommand(i) {
  const c = cmds[i];
  if (!c) return;
  palette.close();
  c.run();
}

function openPalette() {
  if (palette.open) return;
  query.value = '';
  filterCommands();
  palette.showModal();
  query.focus();
}

function bindPalette() {
  if (/Mac|iPhone|iPad/.test(navigator.platform || '')) $('palette-key').textContent = '\u2318K';
  $('open-palette').addEventListener('click', openPalette);
  query.addEventListener('input', filterCommands);
  palette.addEventListener('click', (e) => { if (e.target === palette) palette.close(); });
  palette.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!cmds.length) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + cmds.length) % cmds.length;
      markActive();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      runCommand(active);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      palette.close();
    }
  });
}

/* Keyboard */

function bindKeys() {
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || palette.open) return;
    const k = e.key.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); openPalette(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;

    const byLetter = apps.findIndex((a) => a.letter.toLowerCase() === k);
    const byNumber = /^[1-9]$/.test(k) ? Number(k) - 1 : -1;
    const hit = byLetter >= 0 ? byLetter : byNumber;
    if (apps[hit]) { e.preventDefault(); launch(hit); return; }

    if (k === '/') { e.preventDefault(); openPalette(); return; }
    if (k === 't') { setTheme(theme() === 'ink' ? 'paper' : 'ink'); return; }
    if ((k === 'arrowdown' || k === 'arrowup') && apps.length) {
      e.preventDefault();
      const onRow = rows.includes(document.activeElement);
      const next = onRow ? (selected + (k === 'arrowdown' ? 1 : -1) + apps.length) % apps.length : selected;
      rows[next].focus();
    }
  });
}

/* Start */

async function start() {
  document.querySelectorAll('[data-theme-set]').forEach((b) => {
    b.addEventListener('click', () => setTheme(b.dataset.themeSet));
  });
  bindPalette();
  bindKeys();

  let registry;
  try {
    ({ apps: registry } = await import('../apps/registry.js'));
  } catch {
    syncTheme();
    return fail('The app registry (apps/registry.js) could not be loaded.');
  }
  apps = normalise(registry);
  syncTheme();
  if (!apps.length) return fail('No enabled apps in apps/registry.js.');

  $('apps').replaceChildren(...apps.map(renderRow));
  renderCopy();
  select(0);
}

start();
