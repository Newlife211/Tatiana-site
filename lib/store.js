'use strict';
// Tiny JSON file store with atomic writes. Good for a single-instance personal site.
const fs = require('fs');
const path = require('path');

const DATA = path.join(__dirname, '..', 'data');

function file(name) { return path.join(DATA, name + '.json'); }

function read(name, fallback) {
  try { return JSON.parse(fs.readFileSync(file(name), 'utf8')); }
  catch (e) { return fallback === undefined ? null : fallback; }
}

function write(name, value) {
  const f = file(name);
  const tmp = f + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, f);
}

function ensureContent() {
  if (!fs.existsSync(file('content'))) {
    fs.copyFileSync(file('content.seed'), file('content'));
  }
  for (const n of ['leads', 'posts']) if (!fs.existsSync(file(n))) write(n, []);
}

function append(name, item, max = 5000) {
  const list = read(name, []);
  list.unshift(item);
  if (list.length > max) list.length = max;
  write(name, list);
  return item;
}

module.exports = { read, write, append, ensureContent, DATA };
