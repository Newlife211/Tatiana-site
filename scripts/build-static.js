'use strict';
// Builds a static preview (dist/): every page in RU and EN with relative links.
// Forms and BIS Assistant run in demo mode (nothing is sent). For production use server.js.
const fs = require('fs');
const path = require('path');
const { renderPage, listPages } = require('../lib/render');
const root = path.join(__dirname, '..');
const src = fs.existsSync(path.join(root, 'data/content.json')) ? 'content.json' : 'content.seed.json';
const content = JSON.parse(fs.readFileSync(path.join(root, 'data', src), 'utf8'));
const out = path.join(root, 'dist');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), out, { recursive: true });
let n = 0;
for (const lang of ['ru', 'en']) for (const p of listPages(content)) {
  const dir = path.join(out, lang, p);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), renderPage(content, lang, p, { static: true, demo: true }));
  n++;
}
fs.writeFileSync(path.join(out, 'index.html'), '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=ru/index.html"><title>Tatiana Kiriyanova</title><a href="ru/index.html">Открыть сайт</a>');
console.log(`Static preview: ${n} pages in dist/`);
