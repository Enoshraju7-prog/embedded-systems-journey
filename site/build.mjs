// Embedded Journey: builds the study-log website from the notes in this repo.
//
// Reads README.md, TOPICS.md, concepts/*/README.md, days/*/README.md and projects/*/README.md,
// and writes a static site to site/_out. Nothing in the notes needs to change for the site:
// add a folder, push, and the next build picks it up.
//
//   node build.mjs                 build with base "/"
//   SITE_BASE=/repo/ node build.mjs build for a sub-path

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import MarkdownIt from 'markdown-it';
import GithubSlugger from 'github-slugger';
import hljs from 'highlight.js/lib/core';
import langC from 'highlight.js/lib/languages/c';
import langCpp from 'highlight.js/lib/languages/cpp';
import langBash from 'highlight.js/lib/languages/bash';
import langPython from 'highlight.js/lib/languages/python';
import langJson from 'highlight.js/lib/languages/json';
import langArm from 'highlight.js/lib/languages/armasm';
import langMake from 'highlight.js/lib/languages/makefile';
import langPlain from 'highlight.js/lib/languages/plaintext';

hljs.registerLanguage('c', langC);
hljs.registerLanguage('cpp', langCpp);
hljs.registerLanguage('bash', langBash);
hljs.registerLanguage('python', langPython);
hljs.registerLanguage('json', langJson);
hljs.registerLanguage('armasm', langArm);
hljs.registerLanguage('makefile', langMake);
hljs.registerLanguage('plaintext', langPlain);
hljs.registerAliases(['h'], { languageName: 'c' });
hljs.registerAliases(['c++', 'hpp', 'cc'], { languageName: 'cpp' });
hljs.registerAliases(['sh', 'shell', 'console', 'zsh'], { languageName: 'bash' });
hljs.registerAliases(['py'], { languageName: 'python' });
hljs.registerAliases(['asm', 'arm', 's', 'disasm'], { languageName: 'armasm' });
hljs.registerAliases(['make'], { languageName: 'makefile' });
hljs.registerAliases(['text', 'txt', 'plain', 'output', 'log'], { languageName: 'plaintext' });

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT = path.join(HERE, '_out');
const ICONS = path.join(HERE, 'node_modules', 'lucide-static', 'icons');

let BASE = process.env.SITE_BASE || '/';
if (!BASE.startsWith('/')) BASE = '/' + BASE;
if (!BASE.endsWith('/')) BASE += '/';
const REPO = (process.env.SITE_REPO || 'https://github.com/Enoshraju7-prog/embedded-systems-journey').replace(/\/$/, '');
const BRANCH = process.env.SITE_BRANCH || 'main';
const SITE_URL = (process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '')).replace(/\/$/, '');
const SITE_NAME = 'Embedded Journey';
const GROUPS = ['concepts', 'days', 'projects'];

const warnings = [];
const warn = (m) => { warnings.push(m); console.warn('warn:', m); };

// ---------- small helpers ----------
const rel = (...p) => path.join(ROOT, ...p);
const exists = (p) => fs.existsSync(rel(p));
const read = (p) => fs.readFileSync(rel(p), 'utf8').replace(/\r\n/g, '\n');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const decodeEntities = (s) => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const stripTags = (html) => decodeEntities(String(html).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);
const url = (route = '') => BASE + route;
const posix = (p) => p.split(path.sep).join('/');

const iconCache = new Map();
function icon(name, cls = '') {
  if (!iconCache.has(name)) {
    let file = path.join(ICONS, name + '.svg');
    if (!fs.existsSync(file)) { warn(`icon "${name}" not found`); file = path.join(ICONS, 'file-text.svg'); }
    const svg = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/\s+/g, ' ').trim()
      .replace(/ width="24"/, '').replace(/ height="24"/, '').replace(/ class="[^"]*"/, '');
    iconCache.set(name, svg);
  }
  return iconCache.get(name).replace('<svg ', `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false" `);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
function isoDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}
const fmt = {
  long: (d) => `${DOW[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`,
  mid: (d) => `${DOW[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`,
  short: (d) => `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`,
};

function gitDate(file) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
    return isoDate(out);
  } catch { return null; }
}

// ---------- markdown ----------
const md = new MarkdownIt({ html: true, linkify: false, typographer: false });

function inlineText(tok) {
  if (!tok || !tok.children) return tok?.content || '';
  return tok.children.map((t) => (t.type === 'text' || t.type === 'code_inline' ? t.content : t.type === 'softbreak' ? ' ' : '')).join('').trim();
}

// GitHub-style heading ids, so links like README.md#some-section keep working on the site.
md.core.ruler.push('gh_heading_ids', (state) => {
  const slugger = new GithubSlugger();
  const toks = state.tokens;
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].type !== 'heading_open') continue;
    const text = inlineText(toks[i + 1]);
    const id = slugger.slug(text);
    toks[i].attrSet('id', id);
    toks[i].meta = { text, id };
  }
});

md.renderer.rules.heading_close = (tokens, idx) => {
  const open = tokens[idx - 2];
  const id = open?.attrGet?.('id');
  const tag = tokens[idx].tag;
  const link = (tag === 'h2' || tag === 'h3') && id ? `<a class="hlink" href="#${esc(id)}" aria-label="Link to this section">#</a>` : '';
  return `${link}</${tag}>\n`;
};

const assetsToCopy = new Set();

function splitHash(href) {
  const i = href.indexOf('#');
  return i < 0 ? [href, ''] : [href.slice(0, i), href.slice(i + 1)];
}

function routeForMd(p) {
  if (p === 'README.md') return '';
  if (p === 'TOPICS.md') return 'topics/';
  const parts = p.split('/');
  if (parts.length === 3 && GROUPS.includes(parts[0]) && /^readme\.md$/i.test(parts[2])) return `${parts[0]}/${parts[1]}/`;
  return null;
}

// Rewrites a link written for GitHub (relative .md paths) to the matching site page.
function resolveLink(href, src) {
  if (!href) return { href };
  if (/^(https?:|mailto:|tel:|data:)/i.test(href)) return { href, external: /^https?:/i.test(href) };
  if (href.startsWith('#')) return { href };
  const [p, hash] = splitHash(href);
  let target;
  try { target = path.posix.normalize(path.posix.join(path.posix.dirname(src), decodeURIComponent(p))); } catch { return { href }; }
  if (target.startsWith('..')) return { href };
  target = target.replace(/\/$/, '');
  const h = hash ? '#' + hash : '';
  let route = routeForMd(target);
  if (route == null && exists(target) && fs.statSync(rel(target)).isDirectory() && exists(target + '/README.md')) route = routeForMd(target + '/README.md');
  if (route != null) return { href: url(route) + h };
  if (/\.(svg|png|jpe?g|gif|webp|pdf)$/i.test(target) && exists(target)) {
    assetsToCopy.add(target);
    return { href: url(encodeURI(target)) + h };
  }
  if (exists(target)) return { href: `${REPO}/blob/${BRANCH}/${encodeURI(target)}${h}`, external: true };
  warn(`broken link in ${src}: ${href}`);
  return { href: `${REPO}/blob/${BRANCH}/${encodeURI(target)}${h}`, external: true };
}

md.renderer.rules.link_open = (tokens, idx, opts, env, self) => {
  const t = tokens[idx];
  const r = resolveLink(t.attrGet('href'), env.src);
  t.attrSet('href', r.href);
  if (r.external) { t.attrSet('target', '_blank'); t.attrSet('rel', 'noopener'); }
  return self.renderToken(tokens, idx, opts);
};

md.renderer.rules.image = (tokens, idx, opts, env, self) => {
  const t = tokens[idx];
  const alt = self.renderInlineAsText(t.children, opts, env);
  const r = resolveLink(t.attrGet('src'), env.src);
  env.images.push({ src: r.href, alt });
  return `<img src="${esc(r.href)}" alt="${esc(alt)}" loading="lazy" decoding="async">`;
};

function renderCode(code, lang, env) {
  const l = (lang || '').toLowerCase();
  if (l === 'mermaid') {
    env.mermaid = true;
    env.mermaidCount = (env.mermaidCount || 0) + 1;
    return `<figure class="fig fig-mermaid"><div class="fig-frame"><pre class="mermaid">${esc(code)}</pre></div></figure>\n`;
  }
  let body;
  if (l && hljs.getLanguage(l)) {
    try { body = hljs.highlight(code, { language: l, ignoreIllegals: true }).value; } catch { body = esc(code); }
  } else body = esc(code);
  const label = l ? (hljs.getLanguage(l)?.name || l) : 'text';
  return `<div class="code"><div class="code-h"><span>${esc(label)}</span><button class="copy" type="button" aria-label="Copy code">${icon('copy')}<span>Copy</span></button></div><pre><code class="hljs">${body.replace(/\n$/, '')}</code></pre></div>\n`;
}
md.renderer.rules.fence = (tokens, idx, opts, env) => renderCode(tokens[idx].content, (tokens[idx].info || '').trim().split(/\s+/)[0], env);
md.renderer.rules.code_block = (tokens, idx, opts, env) => renderCode(tokens[idx].content, '', env);
md.renderer.rules.table_open = () => '<div class="tbl"><table>\n';
md.renderer.rules.table_close = () => '</table></div>\n';
md.renderer.rules.blockquote_open = () => '<blockquote class="callout">\n';
md.renderer.rules.hr = () => '<hr class="rule">\n';

// ---------- html polish ----------
function polish(html) {
  // standalone images become framed figures you can open at full size
  html = html.replace(/<p>\s*(<img [^>]*>)\s*<\/p>/g, (m, img) => {
    const src = (/src="([^"]*)"/.exec(img) || [])[1] || '';
    const alt = (/alt="([^"]*)"/.exec(img) || [])[1] || '';
    return `<figure class="fig"><a class="fig-frame" href="${src}" target="_blank" rel="noopener" title="Open full size">${img}</a>`
      + (alt ? `<figcaption><span class="fig-tag">Fig</span>${alt}<span class="fig-open">${icon('arrow-up-right')}full size</span></figcaption>` : '')
      + '</figure>';
  });
  // "**Board:** … / **Docs:** …" line groups become a small spec sheet
  html = html.replace(/<p>([\s\S]*?)<\/p>/g, (m, inner) => {
    const lines = inner.split('\n').map((l) => l.replace(/<br\s*\/?>\s*$/, '').trim()).filter(Boolean);
    if (lines.length < 2 || !lines.every((l) => /^<strong>[^<]{1,40}:<\/strong>/.test(l))) return m;
    return `<div class="specs">${lines.map((l) => `<p class="spec">${l}</p>`).join('')}</div>`;
  });
  // "→" lines become arrow lists, the house style of these notes
  html = html.replace(/<p>([\s\S]*?)<\/p>/g, (m, inner) => {
    const lines = inner.split('\n');
    if (!lines.some((l) => /^\s*→/.test(l))) return m;
    let out = '';
    let buf = [];
    let items = [];
    const flushP = () => { if (buf.length) { out += `<p class="lead-in">${buf.join(' ')}</p>`; buf = []; } };
    const flushL = () => { if (items.length) { out += `<ul class="arrows">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`; items = []; } };
    for (const l of lines) {
      if (/^\s*→/.test(l)) { flushP(); items.push(l.replace(/^\s*→\s*/, '')); } else { flushL(); if (l.trim()) buf.push(l); }
    }
    flushP(); flushL();
    return out;
  });
  // tables with 3+ columns keep a readable width and scroll sideways on phones
  html = html.replace(/<div class="tbl"><table>([\s\S]*?)<\/table><\/div>/g, (m, inner) => {
    const head = (/<tr>([\s\S]*?)<\/tr>/.exec(inner) || [])[1] || '';
    const n = (head.match(/<th/g) || []).length;
    return `<div class="tbl${n >= 3 ? ' tbl-wide' : ''}"><table>${inner}</table></div>`;
  });
  // status emoji in tables become pills
  html = html.replace(/<td>\s*✅\s*([\s\S]*?)<\/td>/g, (m, rest) => `<td><span class="pill done">done</span>${rest.trim() ? ` <span class="pill-note">${rest.trim()}</span>` : ''}</td>`);
  html = html.replace(/<td>\s*⏭️?\s*([\s\S]*?)<\/td>/g, (m, rest) => `<td><span class="pill now">${rest.trim() || 'next'}</span></td>`);
  html = html.replace(/<td>\s*⬜\s*([\s\S]*?)<\/td>/g, (m, rest) => `<td><span class="pill later">to do</span>${rest.trim() ? ` <span class="pill-note">${rest.trim()}</span>` : ''}</td>`);
  return html;
}

function findClose(tokens, i) {
  const open = tokens[i];
  const closeType = open.type.replace('_open', '_close');
  for (let k = i + 1; k < tokens.length; k++) if (tokens[k].type === closeType && tokens[k].level === open.level) return k;
  return i;
}

function renderInlineMd(text, src) {
  const env = { src, images: [] };
  return md.renderInline(text, env);
}

// Parses one markdown file into title, lede, body html, table of contents and search sections.
function renderDoc(src, { ledeFrom = 'blockquote', dropContents = true } = {}) {
  const env = { src, images: [], mermaid: false };
  const tokens = md.parse(read(src), env);
  let title = null;
  let lede = '';
  const i = tokens.findIndex((t) => t.type === 'heading_open' && t.tag === 'h1');
  if (i >= 0) {
    title = tokens[i].meta?.text || inlineText(tokens[i + 1]);
    tokens.splice(i, 3);
    const at = i;
    if (ledeFrom === 'blockquote' && tokens[at]?.type === 'blockquote_open') {
      const j = findClose(tokens, at);
      lede = md.renderer.render(tokens.slice(at + 1, j), md.options, env).replace(/<\/?p>/g, ' ').trim();
      tokens.splice(at, j - at + 1);
    } else if (ledeFrom === 'paragraph' && tokens[at]?.type === 'paragraph_open') {
      const j = findClose(tokens, at);
      lede = md.renderer.render(tokens.slice(at + 1, j), md.options, env).trim();
      tokens.splice(at, j - at + 1);
    }
  }
  if (dropContents) {
    const s = tokens.findIndex((t) => t.type === 'heading_open' && t.tag === 'h2' && /^(contents|table of contents)$/i.test(t.meta?.text || ''));
    if (s >= 0) {
      let e = tokens.findIndex((t, k) => k > s && t.type === 'heading_open' && (t.tag === 'h1' || t.tag === 'h2'));
      if (e < 0) e = tokens.length;
      tokens.splice(s, e - s);
    }
  }
  // tidy dividers left behind
  for (let k = tokens.length - 1; k >= 0; k--) {
    if (tokens[k].type !== 'hr') continue;
    const prev = tokens[k - 1];
    if (k === 0 || k === tokens.length - 1 || prev?.type === 'hr' || tokens[k + 1]?.type === 'heading_open') tokens.splice(k, 1);
  }
  const toc = tokens.filter((t) => t.type === 'heading_open' && (t.tag === 'h2' || t.tag === 'h3'))
    .map((t) => ({ id: t.attrGet('id'), text: t.meta?.text || '', level: t.tag === 'h2' ? 2 : 3 }));
  const html = polish(md.renderer.render(tokens, md.options, env));
  return { title: title || src, lede, html, toc, images: env.images, mermaid: env.mermaid, mermaidCount: env.mermaidCount || 0 };
}

function searchSections(html, page) {
  const out = [];
  const re = /<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g;
  let last = 0;
  let current = { id: '', title: page.title };
  let m;
  const push = (chunk) => {
    const text = stripTags(chunk.replace(/<a class="hlink"[\s\S]*?<\/a>/g, '').replace(/<div class="code-h">[\s\S]*?<\/div>/g, ' ').replace(/<pre class="mermaid">[\s\S]*?<\/pre>/g, ' '));
    if (!text && !current.id) return;
    out.push({ u: url(page.route) + (current.id ? '#' + current.id : ''), p: page.title, k: page.kickerShort, s: current.id ? current.title : '', x: clip(text, 1400) });
  };
  while ((m = re.exec(html))) {
    push(html.slice(last, m.index));
    current = { id: m[2], title: stripTags(m[3].replace(/<a class="hlink"[\s\S]*?<\/a>/g, '')) };
    last = re.lastIndex;
  }
  push(html.slice(last));
  return out;
}

// ---------- README tables (the notes' own index) ----------
function readmeSections() {
  const tokens = md.parse(read('README.md'), { src: 'README.md', images: [] });
  const sections = {};
  let cur = '_intro';
  sections[cur] = { tables: [], paras: [] };
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === 'heading_open' && t.tag === 'h2') { cur = (t.meta?.text || '').toLowerCase(); sections[cur] = { title: t.meta?.text || '', tables: [], paras: [] }; continue; }
    if (t.type === 'heading_open' && t.tag === 'h1') { sections._title = t.meta?.text; continue; }
    if (t.type === 'paragraph_open' && t.level === 0) sections[cur].paras.push(tokens[i + 1].content);
    if (t.type === 'table_open') {
      const j = findClose(tokens, i);
      const rows = [];
      let row = null;
      for (let k = i; k < j; k++) {
        if (tokens[k].type === 'tr_open') row = [];
        if (tokens[k].type === 'inline' && row) row.push(tokens[k].content);
        if (tokens[k].type === 'tr_close') { rows.push(row); row = null; }
      }
      sections[cur].tables.push({ head: rows[0] || [], rows: rows.slice(1) });
      i = j;
    }
  }
  return sections;
}
const findSection = (secs, ...words) => Object.entries(secs).find(([k]) => k !== '_title' && words.every((w) => k.includes(w)))?.[1];
const firstLinkTarget = (cell) => (/\]\(([^)]+)\)/.exec(cell) || [])[1] || '';
const firstLinkText = (cell) => (/\[([^\]]+)\]/.exec(cell) || [])[1] || '';
const mdText = (cell) => stripTags(md.renderInline(cell || '', { src: 'README.md', images: [] }));

// ---------- collect pages ----------
function listDirs(group) {
  if (!exists(group)) return [];
  return fs.readdirSync(rel(group), { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(rel(group, d.name, 'README.md')))
    .map((d) => d.name).sort();
}

// icon + colour per topic; the colour follows the diagram colour code
// (blue = registers/code/CPU, mint = input/measuring, lavender = peripherals, amber = clocks/power, coral = bugs)
const ICON_RULES = [
  [/board|doc|method|study/, 'book-open', 'ink'], [/bus|matrix/, 'network', 'blue'], [/clock|pll|rcc/, 'clock', 'amber'],
  [/analy[sz]er|alias|scope/, 'activity', 'mint'], [/register/, 'binary', 'blue'], [/interrupt|nvic|exti|irq/, 'zap', 'blue'],
  [/volatile/, 'triangle-alert', 'coral'], [/gpio|pin/, 'toggle-right', 'lav'], [/spi|i2c|uart|usart|can\b|serial|protocol/, 'arrow-left-right', 'lav'],
  [/timer|pwm|capture/, 'timer', 'amber'], [/dma/, 'route', 'blue'], [/rtos|task|schedul/, 'layers', 'blue'], [/adc|dac|analog/, 'activity', 'mint'],
  [/boot|flash|memory/, 'microchip', 'blue'], [/debug|fault/, 'square-terminal', 'coral'], [/power|sleep|low-power/, 'zap', 'amber'],
];
const pickIcon = (s) => ICON_RULES.find(([re]) => re.test(s.toLowerCase())) || [null, 'file-text', 'ink'];

const secs = readmeSections();
const conceptTable = findSection(secs, 'concept')?.tables?.[0];
const dateTable = findSection(secs, 'date')?.tables?.[0];
const progressSec = findSection(secs, 'progress');
const projectsSec = findSection(secs, 'project');
const boardsSec = findSection(secs, 'board');
const styleSec = findSection(secs, 'diagram', 'style') || findSection(secs, 'colour') || findSection(secs, 'color');

const conceptMeta = {};
for (const r of conceptTable?.rows || []) {
  const target = firstLinkTarget(r[1] || '');
  const folder = (/concepts\/([^/]+)\//.exec(target) || [])[1];
  if (folder) conceptMeta[folder] = { name: mdText(firstLinkText(r[1])), inside: r[2] || '', diagramsNote: r[3] || '' };
}
const dayMeta = {};
for (const r of dateTable?.rows || []) {
  const folder = (/days\/([^/]+)\//.exec(r.map(firstLinkTarget).find((t) => /days\//.test(t)) || '') || [])[1];
  const date = (/(\d{4}-\d{2}-\d{2})/.exec(r[0] || '') || [])[1];
  if (folder || date) dayMeta[folder || date] = { did: r[1] || '', touched: r[2] || '' };
}

const pages = [];

for (const name of listDirs('concepts')) {
  const src = `concepts/${name}/README.md`;
  const raw = read(src);
  const doc = renderDoc(src, { ledeFrom: 'blockquote' });
  const num = (/^(\d+)/.exec(name) || [])[1] || '';
  const meta = conceptMeta[name] || {};
  const learned = [...new Set(((/\*\*Learned on:\*\*([^\n]*)/.exec(raw) || [])[1] || '').match(/\d{4}-\d{2}-\d{2}/g) || [])].map(isoDate).filter(Boolean);
  const course = (((/\*\*Course:\*\*\s*([^\n]*)/.exec(raw) || [])[1] || '').split(/→|·/)[0] || '').replace(/[*_]/g, '').trim();
  const short = (meta.name || doc.title).split(':')[0].trim();
  const board = ((/\*\*Board:\*\*\s*([A-Za-z0-9-]+)/.exec(raw) || [])[1] || '').trim();
  const [, ic, tone] = pickIcon(name + ' ' + doc.title);
  pages.push({
    kind: 'concept', src, route: `concepts/${name}/`, folder: name, num, ...doc, short, meta, learned, course, board,
    icon: ic, tone, kickerShort: `Concept ${num}`.trim(),
    diagrams: [...new Set(doc.images.map((i) => i.src))].length + doc.mermaidCount,
  });
}

for (const name of listDirs('days')) {
  const src = `days/${name}/README.md`;
  const doc = renderDoc(src, { ledeFrom: 'none', dropContents: false });
  const iso = (/^(\d{4}-\d{2}-\d{2})/.exec(name) || [])[1];
  const date = isoDate(iso);
  const titlePart = doc.title.replace(/^\d{4}-\d{2}-\d{2}\s*[·:\-–—]\s*/, '').trim() || doc.title;
  const meta = dayMeta[name] || dayMeta[iso] || {};
  let touched = (meta.touched || '').match(/\b\d{2}\b/g) || [];
  if (!touched.length) touched = [...new Set((read(src).match(/concepts\/(\d{2})-/g) || []).map((s) => s.slice(9, 11)))];
  pages.push({
    kind: 'day', src, route: `days/${name}/`, folder: name, iso, date, ...doc, title: titlePart, fullTitle: doc.title,
    did: meta.did ? renderInlineMd(meta.did, 'README.md') : '', touched,
    kickerShort: date ? `Day · ${fmt.short(date)}` : 'Day log', icon: 'calendar-days',
  });
}

for (const name of listDirs('projects')) {
  const src = `projects/${name}/README.md`;
  const doc = renderDoc(src, { ledeFrom: 'blockquote' });
  if (!doc.lede) {
    const d2 = renderDoc(src, { ledeFrom: 'paragraph' });
    Object.assign(doc, { lede: d2.lede, html: d2.html, toc: d2.toc });
  }
  const key = (/^(P\d+|B\d+|A\d+)/i.exec(name) || [])[1]?.toUpperCase() || '';
  pages.push({ kind: 'project', src, route: `projects/${name}/`, folder: name, key, ...doc, short: doc.title.split(':')[0].trim(), kickerShort: key ? `Project ${key}` : 'Project', icon: 'wrench' });
}

if (exists('TOPICS.md')) {
  const doc = renderDoc('TOPICS.md', { ledeFrom: 'paragraph', dropContents: false });
  pages.push({ kind: 'topics', src: 'TOPICS.md', route: 'topics/', ...doc, kickerShort: 'Index', icon: 'list' });
}

const concepts = pages.filter((p) => p.kind === 'concept');
const days = pages.filter((p) => p.kind === 'day').sort((a, b) => (a.iso || '').localeCompare(b.iso || ''));
const projects = pages.filter((p) => p.kind === 'project');
const topics = pages.find((p) => p.kind === 'topics');
const conceptByNum = Object.fromEntries(concepts.map((c) => [c.num, c]));
const diagramCount = concepts.reduce((n, c) => n + c.diagrams, 0);

// concepts also learn their dates from the day logs that link to them
for (const d of days) for (const n of d.touched) { const c = conceptByNum[n]; if (c && d.date && !c.learned.some((x) => +x === +d.date)) c.learned.push(d.date); }
for (const c of concepts) c.learned.sort((a, b) => a - b);

// ---------- layout ----------
const buildStamp = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).replace(',', '');

function sidebar(active) {
  const item = (href, label, ic, isActive, extra = '') => `<a class="sb-link${isActive ? ' is-active' : ''}" href="${href}"${isActive ? ' aria-current="page"' : ''}>${icon(ic)}<span class="sb-label">${label}</span>${extra}</a>`;
  const dayMonths = [];
  for (const d of [...days].reverse()) {
    const key = d.date ? `${d.date.getUTCFullYear()}-${String(d.date.getUTCMonth() + 1).padStart(2, '0')}` : 'undated';
    let m = dayMonths.find((x) => x.key === key);
    if (!m) { m = { key, label: d.date ? d.date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }) : 'Undated', days: [] }; dayMonths.push(m); }
    m.days.push(d);
  }
  return `<aside class="sidebar" id="sidebar" aria-label="Site navigation">
  <div class="sb-top">
    <a class="brand" href="${url()}"><span class="logo">${icon('microchip')}</span><span class="brand-t"><b>${SITE_NAME}</b><small>Enosh RD · STM32 notes</small></span></a>
    <button class="sb-close" type="button" data-nav-close aria-label="Close menu">${icon('x')}</button>
    <button class="sb-collapse" type="button" data-sb-toggle aria-controls="sidebar" aria-expanded="true" aria-label="Hide the menu" title="Hide the menu ( [ )">${icon('panel-left-close')}</button>
  </div>
  <button class="sb-search" type="button" data-search-open>${icon('search')}<span>Search</span><kbd>⌘</kbd><kbd>K</kbd></button>
  <nav class="sb-nav">
    <a class="sb-home${active === '' ? ' is-active' : ''}" href="${url()}"${active === '' ? ' aria-current="page"' : ''}>${icon('house')}<span>Home</span></a>
    ${topics ? `<div class="sb-group"><p class="sb-h">Start here</p>${item(url(topics.route), 'Topic index', 'list', active === topics.route)}${conceptByNum['00'] ? item(url(conceptByNum['00'].route), 'How I study', 'book-open', false) : ''}</div>` : ''}
    <div class="sb-group"><p class="sb-h">Concepts <span class="sb-count">${concepts.length}</span></p>
      ${concepts.map((c) => item(url(c.route), esc(c.short), c.icon, active === c.route, `<span class="sb-n">${esc(c.num)}</span>`)).join('\n      ')}
    </div>
    ${projects.length ? `<div class="sb-group"><p class="sb-h">Projects <span class="sb-count">${projects.length}</span></p>${projects.map((p) => item(url(p.route), esc(p.short), 'wrench', active === p.route, p.key ? `<span class="sb-n">${esc(p.key)}</span>` : '')).join('')}</div>` : ''}
    <details class="sb-group sb-drop" data-drop="days" open>
      <summary class="sb-h">Day logs <span class="sb-count">${days.length}</span>${icon('chevron-down')}</summary>
      ${dayMonths.map((m, i) => `<details class="sb-month" data-drop="m-${m.key}"${(m.days.some((d) => d.route === active) || (i === 0 && !days.some((d) => d.route === active))) ? ' open' : ''}>
        <summary class="sb-mh">${icon('chevron-right')}<span>${m.label}</span><span class="sb-n">${m.days.length}</span></summary>
        ${m.days.map((d) => item(url(d.route), `<span class="sb-date">${d.date ? fmt.short(d.date) : ''}</span> ${esc(d.title)}`, 'calendar-days', active === d.route)).join('\n        ')}
      </details>`).join('\n      ')}
      <a class="sb-more" href="${url()}#days">All ${days.length} days ${icon('arrow-right')}</a>
    </details>
  </nav>
  <div class="sb-foot">
    <a class="sb-ic" href="${REPO}" target="_blank" rel="noopener" aria-label="The notes on GitHub" title="The notes on GitHub">${icon('git-branch')}</a>
    <span class="sb-foot-t">Rebuilt on every push</span>
    <button class="theme-tg" type="button" data-theme-toggle aria-label="Switch between light and dark">${icon('sun', 'i-sun')}${icon('moon', 'i-moon')}</button>
  </div>
</aside>`;
}

function tocAside(toc) {
  if (!toc || toc.length < 2) return '';
  return `<aside class="toc" aria-label="On this page"><p class="toc-h">${icon('list')}On this page</p><ol>${toc.map((t) => `<li class="l${t.level}"><a href="#${esc(t.id)}">${esc(t.text)}</a></li>`).join('')}</ol></aside>`;
}

function prevNext(list, page) {
  const i = list.indexOf(page);
  const prev = list[i - 1];
  const next = list[i + 1];
  if (!prev && !next) return '';
  const card = (p, dir) => p ? `<a class="pn pn-${dir}" href="${url(p.route)}"><span class="pn-k">${dir === 'prev' ? icon('arrow-left') + ' Previous' : 'Next ' + icon('arrow-right')}</span><span class="pn-t">${esc(p.kickerShort)} · ${esc(p.short || p.title)}</span></a>` : '<span></span>';
  return `<nav class="pn-row" aria-label="Previous and next">${card(prev, 'prev')}${card(next, 'next')}</nav>`;
}

function layout({ page, title, description, body, toc = '', mermaid = false, bodyClass = '' }) {
  const fullTitle = title === SITE_NAME ? SITE_NAME : `${title} · ${SITE_NAME}`;
  const canonical = SITE_URL ? SITE_URL + url(page?.route || '') : '';
  return `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || '')}">
<meta name="theme-color" content="#f4efe3">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description || '')}">
<meta property="og:type" content="website">
${canonical ? `<link rel="canonical" href="${canonical}"><meta property="og:url" content="${canonical}">` : ''}
<link rel="icon" href="${url('assets/favicon.svg')}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&family=Space+Grotesk:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${url('assets/style.css')}">
<script>try{var t=localStorage.getItem('ej-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;if(localStorage.getItem('ej-sidebar')==='hidden')document.documentElement.dataset.sb='hidden'}catch(e){}</script>
</head>
<body class="${bodyClass}">
<a class="skip" href="#main">Skip to content</a>
<header class="topbar">
  <button class="tb-btn" type="button" data-nav-open aria-label="Open menu" aria-controls="sidebar">${icon('menu')}</button>
  <a class="brand brand-sm" href="${url()}"><span class="logo">${icon('microchip')}</span><b>${SITE_NAME}</b></a>
  <button class="tb-btn" type="button" data-search-open aria-label="Search">${icon('search')}</button>
</header>
<button class="sb-reopen" type="button" data-sb-toggle aria-controls="sidebar" aria-expanded="false" aria-label="Show the menu" title="Show the menu ( [ )"><span class="logo">${icon('microchip')}</span>${icon('panel-left-open', 'sb-reopen-ic')}</button>
<div class="shell">
${sidebar(page?.route ?? null)}
<div class="scrim" data-nav-close></div>
<main id="main" class="main">
  <div class="grid${toc ? ' has-toc' : ''}">
    <article class="doc">
${body}
    </article>
    ${toc}
  </div>
  <footer class="foot">
    <span>Notes by Enosh RD${page?.src ? ` · <a href="${REPO}/blob/${BRANCH}/${encodeURI(page.src)}" target="_blank" rel="noopener">this page on GitHub</a>` : ` · <a href="${REPO}" target="_blank" rel="noopener">source on GitHub</a>`}</span>
    <span>Built from the repo on every push · last build ${esc(buildStamp)} IST</span>
  </footer>
</main>
</div>
<div class="search" id="search" hidden>
  <div class="search-scrim" data-search-close></div>
  <div class="search-box" role="dialog" aria-modal="true" aria-label="Search the notes">
    <label class="search-in">${icon('search')}<input id="search-q" type="search" placeholder="Search a register, a concept or a day…" autocomplete="off" spellcheck="false" aria-controls="search-res"><kbd data-search-close>Esc</kbd></label>
    <ul class="search-res" id="search-res" role="listbox"></ul>
    <p class="search-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></p>
  </div>
</div>
<script>window.EJ_BASE=${JSON.stringify(BASE)};</script>
<script src="${url('assets/app.js')}" defer></script>
${mermaid ? `<script src="${url('assets/mermaid.min.js')}" defer></script><script src="${url('assets/mermaid-init.js')}" defer></script>` : ''}
</body>
</html>
`;
}

function pageHeader({ crumbs, chip, title, lede, meta = '' }) {
  return `<header class="page-h">
  <div class="page-h-row"><p class="crumbs">${crumbs}</p>${chip ? `<p class="kicker">${chip}</p>` : ''}</div>
  <h1>${title}</h1>
  ${lede ? `<p class="lede">${lede}</p>` : ''}
  ${meta ? `<div class="meta">${meta}</div>` : ''}
</header>`;
}

const crumb = (label, href) => href ? `<a href="${href}">${esc(label)}</a>` : `<span>${esc(label)}</span>`;
const sep = '<span class="crumb-sep">/</span>';

// ---------- concept, day, project, topics pages ----------
const outputs = [];

for (const c of concepts) {
  const metaBits = [];
  if (c.learned.length) metaBits.push(`<span class="chip">${icon('calendar-days')}Learned ${c.learned.map((d) => fmt.short(d)).join(', ')}</span>`);
  if (c.diagrams) metaBits.push(`<span class="chip">${icon('image')}${c.diagrams} diagram${c.diagrams === 1 ? '' : 's'}</span>`);
  metaBits.push(`<a class="chip chip-link" href="${REPO}/tree/${BRANCH}/concepts/${encodeURI(c.folder)}" target="_blank" rel="noopener">${icon('git-branch')}On GitHub</a>`);
  const body = pageHeader({
    crumbs: `${crumb('Home', url())}${sep}${crumb('Concepts', url() + '#concepts')}${sep}<span>${esc(c.num)}</span>`,
    chip: [c.course, c.board].filter(Boolean).map(esc).join(' · '),
    title: esc(c.title), lede: c.lede, meta: metaBits.join(''),
  }) + `\n<div class="prose">${c.html}</div>\n${prevNext(concepts, c)}`;
  outputs.push([c.route, layout({ page: c, title: c.title, description: stripTags(c.lede) || c.title, body, toc: tocAside(c.toc), mermaid: c.mermaid, bodyClass: 'k-concept' })]);
}

for (const d of days) {
  const chips = d.touched.map((n) => conceptByNum[n] ? `<a class="chip chip-link" href="${url(conceptByNum[n].route)}"><b>${esc(n)}</b>${esc(conceptByNum[n].short)}</a>` : '').join('');
  const body = pageHeader({
    crumbs: `${crumb('Home', url())}${sep}${crumb('Day logs', url() + '#days')}${sep}<span>${d.iso || ''}</span>`,
    chip: d.date ? `Day log · ${fmt.long(d.date)}` : 'Day log',
    title: esc(d.title), lede: d.did, meta: chips,
  }) + `\n<div class="prose">${d.html}</div>\n${prevNext(days, d)}`;
  outputs.push([d.route, layout({ page: d, title: d.date ? `${fmt.mid(d.date)} · ${d.title}` : d.title, description: stripTags(d.did) || d.title, body, toc: tocAside(d.toc), mermaid: d.mermaid, bodyClass: 'k-day' })]);
}

for (const p of projects) {
  const body = pageHeader({
    crumbs: `${crumb('Home', url())}${sep}${crumb('Projects', url() + '#projects')}${sep}<span>${esc(p.key || p.folder)}</span>`,
    chip: p.kickerShort, title: esc(p.title), lede: p.lede,
    meta: `<a class="chip chip-link" href="${REPO}/tree/${BRANCH}/projects/${encodeURI(p.folder)}" target="_blank" rel="noopener">${icon('git-branch')}Code on GitHub</a>`,
  }) + `\n<div class="prose">${p.html}</div>\n${prevNext(projects, p)}`;
  outputs.push([p.route, layout({ page: p, title: p.title, description: stripTags(p.lede) || p.title, body, toc: tocAside(p.toc), mermaid: p.mermaid, bodyClass: 'k-project' })]);
}

if (topics) {
  const body = pageHeader({
    crumbs: `${crumb('Home', url())}${sep}<span>Topic index</span>`,
    chip: 'Every topic → its page → the day', title: esc(topics.title), lede: topics.lede,
  }) + `\n<div class="prose">${topics.html}</div>`;
  outputs.push([topics.route, layout({ page: topics, title: topics.title, description: stripTags(topics.lede), body, toc: tocAside(topics.toc), bodyClass: 'k-topics' })]);
}

// ---------- home ----------
function homePage() {
  const siteTitle = secs._title || SITE_NAME;
  const isImageOnly = (p) => /^\s*(\[?!\[[^\]]*\]\([^)]*\)\]?(\([^)]*\))?\s*)+$/.test(p) || /^\s*<(a|img)\b[\s\S]*>\s*$/i.test(p);
  const intro = (secs._intro?.paras || []).filter((p) => !/^\*\*(author|live site|site|website)\b/i.test(p.trim()) && !isImageOnly(p));
  const author = (secs._intro?.paras || []).find((p) => /^\*\*author/i.test(p.trim()));
  const ledeMd = intro[0] || '';
  const hintMd = intro.slice(1).join(' ');
  const latest = days[days.length - 1];
  const first = days[0];

  // progress register from the README's course table
  const prog = (progressSec?.tables?.[0]?.rows || []).map((r) => {
    const s = r[1] || '';
    const state = /✅/.test(s) ? 'done' : /⏭/.test(s) ? 'next' : 'todo';
    return { name: mdText(r[0]), state, note: mdText(s.replace(/✅|⏭️?|⬜/g, '')), concepts: (r[2] || '').match(/\b\d{2}\b/g) || [] };
  });
  const doneN = prog.filter((p) => p.state === 'done').length;
  const value = prog.reduce((v, p, i) => (p.state === 'done' ? v | (1 << i) : v), 0);

  const lastDiagramConcept = [...concepts].reverse().find((c) => c.images.length);
  const latestConcept = concepts[concepts.length - 1];
  const progTitle = (progressSec?.title || '').replace(/progress/i, '').trim() || 'Course';
  const regName = ((/mcu\s*\d/i.exec(progTitle) || ['COURSE'])[0].replace(/\s+/g, '') + '_PROGRESS').toUpperCase();
  const hero = lastDiagramConcept?.images[0];

  const statCell = (n, label) => `<div class="stat"><b>${n}</b><span>${label}</span></div>`;

  const conceptCards = concepts.map((c) => `
      <a class="ccard" href="${url(c.route)}">
        <span class="ccard-top"><span class="ccard-ic" data-tone="${c.tone}">${icon(c.icon)}</span><span class="ccard-n">${esc(c.num)}</span></span>
        <span class="ccard-t">${esc(c.meta.name || c.short)}</span>
        <span class="ccard-d">${esc(clip(mdText(c.meta.inside) || stripTags(c.lede), 150))}</span>
        <span class="ccard-f"><span>${c.diagrams ? `${c.diagrams} diagram${c.diagrams === 1 ? '' : 's'}` : 'notes'}${c.learned.length ? ` · ${fmt.short(c.learned[c.learned.length - 1])}` : ''}</span>${icon('arrow-up-right')}</span>
      </a>`).join('');

  const dayRows = [...days].reverse().map((d) => `
      <a class="dayrow" href="${url(d.route)}">
        <span class="dticket"><b>${d.date ? String(d.date.getUTCDate()).padStart(2, '0') : '··'}</b><span>${d.date ? MONTHS[d.date.getUTCMonth()] : ''}</span><i>${d.date ? DOW[d.date.getUTCDay()] : ''}</i></span>
        <span class="dmain"><span class="dtitle">${(d.did || esc(d.title)).replace(/<a [^>]*>|<\/a>/g, '')}</span>
          <span class="dchips">${d.touched.map((n) => `<span class="nchip" title="${esc(conceptByNum[n]?.short || '')}">${esc(n)}</span>`).join('')}</span></span>
        ${icon('arrow-right', 'dgo')}
      </a>`).join('');

  const bits = prog.map((p, i) => ({ ...p, i })).reverse().map((p) => `<span class="bit is-${p.state}" title="Bit ${p.i}: ${esc(p.name)}"><i>${p.i}</i><b>${p.state === 'done' ? 1 : p.state === 'next' ? '…' : 0}</b></span>`).join('');
  const fields = prog.map((p, i) => `<li class="field is-${p.state}"><span class="f-bit">bit ${i}</span><span class="f-name">${esc(p.name)}</span><span class="pill ${p.state === 'done' ? 'done' : p.state === 'next' ? 'now' : 'later'}">${p.state === 'done' ? 'done' : p.state === 'next' ? 'next' : 'to do'}</span><span class="f-links">${p.concepts.map((n) => conceptByNum[n] ? `<a class="nchip" href="${url(conceptByNum[n].route)}" title="${esc(conceptByNum[n].short)}">${n}</a>` : '').join('')}</span></li>`).join('');

  const projRows = (projectsSec?.tables?.[0]?.rows || []).map((r) => {
    const key = mdText(r[0]);
    const statusCell = r[r.length - 1] || '';
    const status = mdText(statusCell);
    const notStarted = /not started/i.test(status);
    const page = projects.find((p) => p.key === key.toUpperCase());
    const inner = `<span class="pcard-k">${esc(key)}</span><span class="pcard-t">${esc(mdText(r[1]))}</span><span class="pcard-s"><span class="pill ${notStarted ? 'later' : /done|✅/i.test(status) ? 'done' : 'now'}">${notStarted ? 'not started' : /done|✅/i.test(status) && !/→/.test(status) ? 'done' : 'in progress'}</span>${notStarted ? '' : `<span class="pcard-note">${esc(status)}</span>`}</span>`;
    return page ? `<a class="pcard" href="${url(page.route)}">${inner}</a>` : `<div class="pcard">${inner}</div>`;
  }).join('');
  const shipLine = (projectsSec?.paras || []).find((p) => /every project/i.test(p));

  const boards = (boardsSec?.tables?.[0]?.rows || []).map((r) => `<li><b>${esc(mdText(r[0]))}</b><span>${esc(mdText(r[1]))}</span><small>${esc(mdText(r[2]))}</small></li>`).join('');
  const tools = (boardsSec?.paras || []).find((p) => /tools/i.test(p));
  const SW = { '🟦': 'blue', '🟩': 'mint', '🟪': 'lav', '🟨': 'amber', '🟥': 'coral', '🟧': 'amber' };
  const swatches = (styleSec?.tables?.[0]?.rows || []).map((r) => {
    const e = Object.keys(SW).find((k) => (r[0] || '').includes(k));
    return `<li><span class="sw sw-${SW[e] || 'ink'}"></span><b>${esc(mdText((r[0] || '').replace(/🟦|🟩|🟪|🟨|🟥|🟧/g, '')))}</b><span>${esc(mdText(r[1]))}</span></li>`;
  }).join('');

  const body = `
<section class="hero">
  <div class="hero-main">
    <div class="page-h-row"><p class="crumbs"><span>Study log</span>${sep}<span>${first?.date ? `since ${fmt.short(first.date)} ${first.date.getUTCFullYear()}` : 'STM32'}</span></p><p class="kicker">${esc([latestConcept?.course, latestConcept?.board].filter(Boolean).join(' · ') || 'STM32')}</p></div>
    <h1>${esc(siteTitle.replace(/\s+\S+$/, ''))} <em>${esc((/\S+$/.exec(siteTitle) || [''])[0])}</em></h1>
    ${ledeMd ? `<p class="lede">${renderInlineMd(ledeMd, 'README.md')}</p>` : ''}
    <button class="bigsearch" type="button" data-search-open>${icon('search')}<span>Search a register, a concept or a day…</span><kbd>⌘</kbd><kbd>K</kbd></button>
    ${hintMd ? `<p class="hint">${renderInlineMd(hintMd, 'README.md')}</p>` : ''}
  </div>
  <aside class="card stats">
    <p class="card-k">The log so far</p>
    <div class="stat-grid">${statCell(concepts.length, 'concepts')}${statCell(days.length, 'study days')}${statCell(diagramCount, 'diagrams')}${prog.length ? statCell(`${doneN}<small>/${prog.length}</small>`, 'MCU1 sections') : statCell(projects.length, 'projects')}</div>
    ${latest ? `<a class="stats-latest" href="${url(latest.route)}"><span class="mono">Latest · ${latest.date ? fmt.mid(latest.date) : ''}</span><span>${esc(latest.title)}</span>${icon('arrow-up-right')}</a>` : ''}
    ${author ? `<p class="stats-by">${renderInlineMd(author, 'README.md')}</p>` : ''}
  </aside>
</section>

${conceptByNum['00'] ? `<a class="startbar" href="${url(conceptByNum['00'].route)}"><span class="startbar-ic">${icon('book-open')}</span><span class="startbar-t"><b>New here?</b><span>Start with ${esc(conceptByNum['00'].title)}.</span></span><span class="startbar-go">Start here ${icon('arrow-right')}</span></a>` : ''}

${hero ? `<figure class="preview">
  <div class="preview-bar"><span class="dots"><i></i><i></i><i></i></span><span class="mono">${esc(lastDiagramConcept.route)}</span><a href="${url(lastDiagramConcept.route)}">Open ${esc(lastDiagramConcept.num)} · ${esc(lastDiagramConcept.short)} ${icon('arrow-right')}</a></div>
  <a class="preview-img" href="${hero.src}" target="_blank" rel="noopener"><img src="${hero.src}" alt="${esc(hero.alt)}" decoding="async"></a>
  <figcaption><span class="fig-tag">Latest diagram</span>${esc(hero.alt)}</figcaption>
</figure>` : ''}

<section class="hsec" id="concepts">
  <div class="hsec-h"><div><p class="eyebrow">Find your way</p><h2>Concepts, in course order</h2></div><p class="hsec-note">${concepts.length} pages · ${diagramCount} diagrams</p></div>
  <div class="cgrid">${conceptCards}
  </div>
</section>

<section class="hsec" id="days">
  <div class="hsec-h"><div><p class="eyebrow">Day by day</p><h2>What I did, and when</h2></div><p class="hsec-note">${days.length} logs${first?.date && latest?.date ? ` · ${fmt.short(first.date)} → ${fmt.short(latest.date)}` : ''}</p></div>
  <div class="daylist">${dayRows}
  </div>
</section>

${prog.length ? `<section class="hsec" id="progress">
  <div class="hsec-h"><div><p class="eyebrow">Course progress</p><h2>${esc(progTitle)}, as a register</h2></div><p class="hsec-note">${doneN} of ${prog.length} sections done</p></div>
  <div class="reg card">
    <div class="reg-h"><code>${esc(regName)}</code><span class="mono">value <b>0x${value.toString(16).toUpperCase().padStart(Math.ceil(prog.length / 4), '0')}</b></span></div>
    <div class="reg-bits" style="--n:${prog.length}">${bits}</div>
    <p class="reg-cap">Bit 0 is the first course section. Read it right to left, like a register map in RM0390.</p>
    <ol class="fields">${fields}</ol>
  </div>
</section>` : ''}

${projRows ? `<section class="hsec" id="projects">
  <div class="hsec-h"><div><p class="eyebrow">Build it</p><h2>Projects</h2></div>${shipLine ? `<p class="hsec-note hsec-note-w">${renderInlineMd(shipLine, 'README.md')}</p>` : ''}</div>
  <div class="pgrid">${projRows}</div>
</section>` : ''}

<section class="hsec cols2" id="bench">
  ${boards ? `<div class="card"><p class="card-k">My bench</p><ul class="boards">${boards}</ul>${tools ? `<p class="tools">${renderInlineMd(tools, 'README.md')}</p>` : ''}</div>` : ''}
  ${swatches ? `<div class="card"><p class="card-k">How to read the diagrams</p><ul class="swatches">${swatches}</ul><p class="tools">A colour always means the same thing, on every diagram.</p></div>` : ''}
</section>`;
  return layout({ page: { route: '', src: 'README.md' }, title: SITE_NAME, description: mdText(ledeMd) || 'Embedded systems study log', body, bodyClass: 'k-home' });
}
outputs.push(['', homePage()]);

outputs.push(['404/', layout({
  page: null, title: 'Page not found', description: 'Page not found',
  body: pageHeader({ crumbs: crumb('Home', url()), chip: 'Error 0x404', title: 'This page isn’t in the notes', lede: 'It may have moved when the notes were reorganised. Search for it, or start from the home page.' })
    + `<p><button class="bigsearch" type="button" data-search-open>${icon('search')}<span>Search the notes…</span><kbd>⌘</kbd><kbd>K</kbd></button></p>`,
})]);

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
for (const [route, html] of outputs) {
  const dir = path.join(OUT, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}
fs.copyFileSync(path.join(OUT, '404', 'index.html'), path.join(OUT, '404.html'));
for (const a of assetsToCopy) {
  fs.mkdirSync(path.dirname(path.join(OUT, a)), { recursive: true });
  fs.copyFileSync(rel(a), path.join(OUT, a));
}
for (const f of ['style.css', 'app.js', 'favicon.svg', 'mermaid-init.js']) fs.copyFileSync(path.join(HERE, 'assets', f), path.join(OUT, 'assets', f));
if (pages.some((p) => p.mermaid)) fs.copyFileSync(path.join(HERE, 'node_modules', 'mermaid', 'dist', 'mermaid.min.js'), path.join(OUT, 'assets', 'mermaid.min.js'));

const index = pages.flatMap((p) => searchSections(p.html, p).map((s, i) => (i === 0 && p.lede ? { ...s, x: clip(stripTags(p.lede) + ' ' + s.x, 1400) } : s)));
fs.writeFileSync(path.join(OUT, 'search.json'), JSON.stringify(index));

if (SITE_URL) {
  const urls = ['', ...pages.map((p) => p.route)].map((r) => `<url><loc>${SITE_URL}${url(r)}</loc></url>`).join('');
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}${url('sitemap.xml')}\n`);
}

console.log(`built ${outputs.length} pages (${concepts.length} concepts, ${days.length} days, ${projects.length} projects), ${index.length} search entries, ${assetsToCopy.size} assets, base ${BASE}`);
if (warnings.length) console.log(`${warnings.length} warning(s)`);
