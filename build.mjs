import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const s = JSON.parse(readFileSync('site.json', 'utf8'));
const layout = JSON.parse(readFileSync('layout.json', 'utf8'));
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const url = (v) => (/^(https?:|mailto:|tel:)/i.test(String(v || '').trim()) ? esc(String(v).trim()) : '');
const pic = (v) => (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v || '') ? v : url(v));
const rows = (v) => String(v || '').split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((r) => r[0]);
const section = (title, body) => (body ? '<section><h2>' + title + '</h2>' + body + '</section>' : '');
const cards = (v) => { const r = rows(v); return r.length ? '<div class="grid">' + r.map(([t, d, u]) => '<article><h3>' + (url(u) ? '<a href="' + url(u) + '">' + esc(t) + '</a>' : esc(t)) + '</h3><p>' + esc(d) + '</p></article>').join('') + '</div>' : ''; };
const button = (href, text) => (href ? '<a class="btn" href="' + href + '">' + esc(text) + '</a>' : '');
const wa = String(s.whatsapp || '').replace(/\D/g, '');
const parts = {
  about: section('About', s.about ? '<p>' + esc(s.about).replace(/\n/g, '<br>') + '</p>' : ''),
  services: section('Services', cards(s.services)),
  projects: section('Projects', cards(s.projects)),
  links: section('Links', rows(s.links).map(([t, u]) => button(url(u), t)).join('')),
  contact: section('Contact', button(s.email ? url('mailto:' + s.email) : '', 'Email') + button(s.phone ? url('tel:' + s.phone) : '', 'Call') + button(wa ? 'https://wa.me/' + wa : '', 'WhatsApp') + (s.address ? '<p>' + esc(s.address) + '</p>' : ''))
};
const color = /^#[0-9a-f]{6}$/i.test(s.color) ? s.color : layout.color;
const font = { serif: 'Georgia, serif', mono: 'monospace' }[s.font] || 'system-ui, sans-serif';
const theme = s.theme === 'dark' ? '--bg:#0f1115;--fg:#e8e8ea;--card:#1a1d24;' : '--bg:#fafafa;--fg:#1c1c1e;--card:#ffffff;';
const css = ':root{' + theme + '--accent:' + color + ';--font:' + font + '}\n' + readFileSync('style.css', 'utf8') + String(s.css || '').replace(/</g, '');
const html = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(s.name) + '</title><meta name="description" content="' + esc(s.tagline) + '"><style>' + css + '</style></head><body class="' + layout.kind + '"><header>' + (pic(s.photo) ? '<img src="' + pic(s.photo) + '" alt="">' : '') + '<h1>' + esc(s.name) + '</h1><p>' + esc(s.tagline) + '</p></header><main>' + layout.sections.map((k) => parts[k]).join('') + '</main><footer>' + esc(s.name) + '</footer></body></html>';
mkdirSync('build', { recursive: true });
writeFileSync('build/index.html', html);
