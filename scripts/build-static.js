'use strict';
// Builds a static preview (dist/) — RU at index.html, EN at en/index.html.
// Chat runs in demo mode (scripted), forms simulate sending. For production use server.js.
const fs = require('fs');
const path = require('path');
const { render } = require('../lib/render');
const root = path.join(__dirname, '..');
const content = JSON.parse(fs.readFileSync(path.join(root, 'data', fs.existsSync(path.join(root, 'data/content.json')) ? 'content.json' : 'content.seed.json'), 'utf8'));
const out = path.join(root, 'dist');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'public'), out, { recursive: true });
fs.mkdirSync(path.join(out, 'en'), { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), render(content, 'ru', { assetBase: './', links: { ru: './', en: './en/' }, demo: true }));
fs.writeFileSync(path.join(out, 'en', 'index.html'), render(content, 'en', { assetBase: '../', links: { ru: '../', en: './' }, demo: true }));
console.log('Static preview built in dist/');
