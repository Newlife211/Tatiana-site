'use strict';
/*  Tatiana Kiriyanova — website server (zero dependencies, Node 18+)
    - SSR bilingual site (/ru/, /en/) with SEO, sitemap, robots
    - Leads & orders -> Telegram group
    - AI consultant (/api/chat) with lead capture
    - Admin panel (/admin) + content API + social auto-posting scheduler        */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ---- .env loader ----
(function loadEnv() {
  const f = path.join(__dirname, '.env');
  if (!fs.existsSync(f)) return;
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
})();

const store = require('./lib/store');
const { renderPage, listPages } = require('./lib/render');
const tg = require('./lib/telegram');
const ai = require('./lib/ai');
const social = require('./lib/social');

const PORT = Number(process.env.PORT || 3000);
const PUBLIC = path.join(__dirname, 'public');
const ADMIN = path.join(__dirname, 'admin');
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

store.ensureContent();

// ---- helpers ----
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const SEC_HEADERS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN', 'Permissions-Policy': 'camera=(), microphone=(), geolocation=()' };

function send(res, code, body, headers = {}) {
  res.writeHead(code, Object.assign({}, SEC_HEADERS, headers));
  res.end(body);
}
function json(res, code, obj) { send(res, code, JSON.stringify(obj), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); }
function readBody(req, limit = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(Object.assign(new Error('Payload too large'), { code: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch (e) { reject(Object.assign(new Error('Bad JSON'), { code: 400 })); } });
    req.on('error', reject);
  });
}
function ip(req) { return (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress; }
const buckets = new Map();
function limited(req, key, max, windowMs) {
  const k = key + ':' + ip(req); const now = Date.now();
  const b = buckets.get(k) || { n: 0, t: now };
  if (now - b.t > windowMs) { b.n = 0; b.t = now; }
  b.n++; buckets.set(k, b);
  return b.n > max;
}
setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (now - b.t > 3600000) buckets.delete(k); }, 600000).unref();
const clean = (v, n = 500) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const uid = () => Date.now().toString(36) + crypto.randomBytes(3).toString('hex');

// ---- admin auth (HMAC tokens, 7 days) ----
function sign(payload) { const b = Buffer.from(JSON.stringify(payload)).toString('base64url'); return b + '.' + crypto.createHmac('sha256', SECRET).update(b).digest('base64url'); }
function verify(token) {
  if (!token) return null; const [b, s] = token.split('.');
  if (!b || !s) return null;
  const exp = crypto.createHmac('sha256', SECRET).update(b).digest('base64url');
  if (s.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(exp))) return null;
  const p = JSON.parse(Buffer.from(b, 'base64url').toString()); return p.exp > Date.now() ? p : null;
}
function authed(req) { const h = req.headers.authorization || ''; return verify(h.replace(/^Bearer\s+/i, '')); }

// ---- SSR cache ----
let htmlCache = {};
function analyticsTags() {
  return [
    process.env.GA_ID && `<script async src="https://www.googletagmanager.com/gtag/js?id=${process.env.GA_ID}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${process.env.GA_ID}');</script>`,
    process.env.YM_ID && `<script>window.__YM=${Number(process.env.YM_ID)};(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${Number(process.env.YM_ID)},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true});</script>`,
    process.env.GOOGLE_VERIFY && `<meta name="google-site-verification" content="${process.env.GOOGLE_VERIFY}">`,
    process.env.YANDEX_VERIFY && `<meta name="yandex-verification" content="${process.env.YANDEX_VERIFY}">`
  ].filter(Boolean).join('\n');
}
function page(lang, p = '') {
  const key = lang + ':' + p;
  if (!(key in htmlCache)) {
    const content = store.read('content');
    if (process.env.SITE_URL) content.site.url = process.env.SITE_URL;
    htmlCache[key] = renderPage(content, lang, p, { analytics: analyticsTags() });
  }
  return htmlCache[key];
}

// ---- static ----
function serveStatic(req, res, root, rel) {
  const file = path.join(root, path.normalize(decodeURIComponent(rel)).replace(/^(\.\.[/\\])+/, ''));
  if (!file.startsWith(root)) return false;
  let f = file;
  try { if (fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); } catch (e) { return false; }
  if (!fs.existsSync(f)) return false;
  const ext = path.extname(f).toLowerCase();
  const longCache = /\/(img|uploads)\//.test(f) || ['.woff2'].includes(ext);
  const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': longCache ? 'public, max-age=2592000' : root === ADMIN ? 'no-store' : 'public, max-age=3600' };
  if (ext === '.svg' && /uploads/.test(f)) headers['Content-Security-Policy'] = "script-src 'none'";
  res.writeHead(200, Object.assign({}, SEC_HEADERS, headers));
  fs.createReadStream(f).pipe(res);
  return true;
}

// ---- notifications ----
function productName(id) {
  const c = store.read('content');
  const p = [...c.programs.items, ...c.corporate.tiers].find(x => x.id === id);
  if (p) return `${p.name.ru} — ${(p.sub || {}).ru || ''}`;
  const m = String(id || '').match(/^extra-(\d+)$/);
  if (m && c.corporate.extras[+m[1]]) return c.corporate.extras[+m[1]].name.ru;
  return { undecided: 'Не определился — нужна помощь с выбором', speaking: 'Приглашение выступить', consult: 'Обсуждение задачи' }[id] || id;
}
async function notifyLead(lead, extraText) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_LEADS_CHAT_ID;
  if (!token || !chat) { console.warn('[lead] Telegram not configured; lead saved locally only'); return false; }
  const extra = process.env.TELEGRAM_LEADS_THREAD_ID ? { message_thread_id: Number(process.env.TELEGRAM_LEADS_THREAD_ID) } : {};
  let text = tg.formatLead(lead, productName(lead.product));
  if (extraText) text += '\n\n<b>Диалог:</b>\n<blockquote expandable>' + tg.escHtml(extraText).slice(0, 2500) + '</blockquote>';
  try { await tg.sendMessage(token, chat, text, extra); return true; }
  catch (e) { console.error('[lead] telegram error:', e.message); return false; }
}
async function notifyPost(post) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_LEADS_CHAT_ID;
  if (!token || !chat || process.env.NOTIFY_POSTS === 'false') return;
  const lines = Object.entries(post.results || {}).map(([n, r]) => `${r.ok ? '✅' : '❌'} ${n}${r.ok ? '' : ': ' + tg.escHtml(r.error)}`);
  await tg.sendMessage(token, chat, `<b>📣 Автопостинг: ${post.status}</b>\n${tg.escHtml((post.text || '').slice(0, 120))}…\n\n${lines.join('\n')}`);
}

function saveLead(body, type) {
  const content = store.read('content');
  const corpIds = (content.corporate.tiers || []).map(t => t.id);
  const lead = {
    id: uid(), type, status: 'new', createdAt: new Date().toISOString(),
    name: clean(body.name, 100), contact: clean(body.contact, 120), company: clean(body.company, 160), position: clean(body.position, 120),
    team: clean(body.team, 20), product: clean(body.product, 60) || 'undecided', format: clean(body.format, 40), date: clean(body.date || body.time, 120),
    event: clean(body.event, 200), audience: clean(body.audience, 200),
    message: clean(body.message, 2000), need: clean(body.need, 800), summary: clean(body.summary, 1200),
    lang: body.lang === 'en' ? 'en' : 'ru', page: clean(body.page, 300), consent: body.consent === true || body.consent === 'on',
    utm: body.utm && typeof body.utm === 'object' ? Object.fromEntries(Object.entries(body.utm).slice(0, 6).map(([k, v]) => [clean(k, 30), clean(v, 100)])) : {}
  };
  lead.segment = type === 'speaker' ? 'speaker' : (type === 'corporate' || body.segment === 'corporate' || corpIds.includes(lead.product) || /^extra-/.test(lead.product)) ? 'b2b' : 'b2c';
  store.append('leads', lead);
  return lead;
}

// ---- router ----
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    // Pages
    if (req.method === 'GET' && p === '/') {
      const lang = /^en/i.test(req.headers['accept-language'] || '') ? 'en' : 'ru';
      return send(res, 302, '', { Location: '/' + lang + '/' });
    }
    const pm = req.method === 'GET' && p.match(/^\/(ru|en)(\/.*)?$/);
    if (pm) {
      if (!p.endsWith('/')) return send(res, 301, '', { Location: p + '/' + url.search });
      const html = page(pm[1], (pm[2] || '').replace(/^\/|\/$/g, ''));
      if (html) return send(res, 200, html, { 'Content-Type': MIME['.html'], 'Cache-Control': 'public, max-age=300' });
    }
    if (req.method === 'GET' && p === '/robots.txt') {
      const base = (process.env.SITE_URL || `http://${req.headers.host}`).replace(/\/$/, '');
      return send(res, 200, `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\nHost: ${base.replace(/^https?:\/\//, '')}\n`, { 'Content-Type': MIME['.txt'] });
    }
    if (req.method === 'GET' && p === '/sitemap.xml') {
      const base = (process.env.SITE_URL || `http://${req.headers.host}`).replace(/\/$/, '');
      const last = new Date(fs.statSync(path.join(store.DATA, 'content.json')).mtime).toISOString().slice(0, 10);
      const pages = listPages(store.read('content'));
      const urls = pages.map(pg => ['ru', 'en'].map(l => `<url><loc>${base}/${l}/${pg ? pg + '/' : ''}</loc><lastmod>${last}</lastmod><changefreq>${pg ? 'monthly' : 'weekly'}</changefreq><priority>${pg ? (pg.includes('/') ? '0.7' : '0.8') : '1.0'}</priority><xhtml:link rel="alternate" hreflang="ru" href="${base}/ru/${pg ? pg + '/' : ''}"/><xhtml:link rel="alternate" hreflang="en" href="${base}/en/${pg ? pg + '/' : ''}"/></url>`).join('')).join('');
      return send(res, 200, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`, { 'Content-Type': MIME['.xml'] });
    }

    // Public API
    if (req.method === 'POST' && p === '/api/lead') {
      if (limited(req, 'lead', 8, 10 * 60000)) return json(res, 429, { error: 'Too many requests' });
      const body = await readBody(req);
      if (body.website) return json(res, 200, { ok: true }); // honeypot
      if (!clean(body.name) || !clean(body.contact)) return json(res, 400, { error: 'name and contact are required' });
      const type = ['individual', 'corporate', 'speaker', 'order', 'chat'].includes(body.type) ? body.type : 'individual';
      if (type !== 'chat' && !(body.consent === true || body.consent === 'on')) return json(res, 400, { error: 'consent is required' });
      const lead = saveLead(body, type);
      const sent = await notifyLead(lead);
      return json(res, 200, { ok: true, id: lead.id, delivered: sent });
    }
    if (req.method === 'POST' && p === '/api/chat') {
      if (limited(req, 'chat', 60, 10 * 60000)) return json(res, 429, { error: 'Too many requests' });
      const body = await readBody(req);
      const sid = clean(body.sessionId, 64) || uid();
      const msg = clean(body.message, 1000);
      if (!msg) return json(res, 400, { error: 'empty' });
      const lang = body.lang === 'en' ? 'en' : 'ru';
      const out = await ai.chat(store.read('content'), sid, msg, lang);
      if (out.lead) {
        const lead = saveLead(Object.assign({}, out.lead, { lang, page: body.page, utm: body.utm, consent: true }), 'chat');
        notifyLead(lead, out.transcript);
      }
      return json(res, 200, { reply: out.reply, quick: out.quick || [], booked: !!out.lead });
    }

    // Admin API
    if (p === '/api/admin/login' && req.method === 'POST') {
      if (limited(req, 'login', 10, 15 * 60000)) return json(res, 429, { error: 'Слишком много попыток' });
      const body = await readBody(req);
      if (!ADMIN_PASSWORD) return json(res, 500, { error: 'ADMIN_PASSWORD не задан в .env' });
      const a = Buffer.from(String(body.password || '')), b = Buffer.from(ADMIN_PASSWORD);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return json(res, 401, { error: 'Неверный пароль' });
      return json(res, 200, { token: sign({ u: 'admin', exp: Date.now() + 7 * 864e5 }) });
    }
    if (p.startsWith('/api/admin/')) {
      if (!authed(req)) return json(res, 401, { error: 'unauthorized' });
      const seg = p.replace('/api/admin/', '').split('/');

      if (seg[0] === 'status' && req.method === 'GET') {
        return json(res, 200, {
          ai: ai.aiEnabled() ? (process.env.AI_PROVIDER || 'anthropic') + ' · ' + (process.env.AI_MODEL || 'default') : false,
          telegramLeads: !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_LEADS_CHAT_ID),
          networks: social.status(), siteUrl: process.env.SITE_URL || ''
        });
      }
      if (seg[0] === 'content') {
        if (req.method === 'GET') return json(res, 200, store.read('content'));
        if (req.method === 'PUT') {
          const body = await readBody(req, 2 * 1024 * 1024);
          if (!body || !body.site || !body.hero || !body.programs) return json(res, 400, { error: 'Некорректная структура контента' });
          const backups = path.join(store.DATA, 'backups'); fs.mkdirSync(backups, { recursive: true });
          fs.copyFileSync(path.join(store.DATA, 'content.json'), path.join(backups, `content-${Date.now()}.json`));
          const old = fs.readdirSync(backups).sort(); while (old.length > 30) fs.unlinkSync(path.join(backups, old.shift()));
          store.write('content', body); htmlCache = {};
          return json(res, 200, { ok: true });
        }
      }
      if (seg[0] === 'leads') {
        const leads = store.read('leads', []);
        if (req.method === 'GET') return json(res, 200, leads);
        const lead = leads.find(l => l.id === seg[1]);
        if (!lead) return json(res, 404, { error: 'not found' });
        if (req.method === 'PATCH') { const b = await readBody(req); if (b.status) lead.status = clean(b.status, 20); if (b.note != null) lead.note = clean(b.note, 2000); store.write('leads', leads); return json(res, 200, lead); }
        if (req.method === 'DELETE') { store.write('leads', leads.filter(l => l.id !== seg[1])); return json(res, 200, { ok: true }); }
      }
      if (seg[0] === 'posts') {
        const posts = store.read('posts', []);
        if (req.method === 'GET' && !seg[1]) return json(res, 200, posts);
        if (req.method === 'POST' && !seg[1]) {
          const b = await readBody(req, 256 * 1024);
          const post = { id: uid(), createdAt: new Date().toISOString(), text: clean(b.text, 5000), texts: b.texts || {}, image: clean(b.image, 300), link: clean(b.link, 300), networks: (b.networks || []).filter(n => social.NETWORKS[n]), scheduledAt: b.scheduledAt || new Date().toISOString(), repeat: b.repeat || 'none', status: b.draft ? 'draft' : 'scheduled', results: {} };
          posts.unshift(post); store.write('posts', posts); return json(res, 200, post);
        }
        const post = posts.find(x => x.id === seg[1]);
        if (!post) return json(res, 404, { error: 'not found' });
        if (req.method === 'PUT') {
          const b = await readBody(req, 256 * 1024);
          Object.assign(post, { text: clean(b.text, 5000), texts: b.texts || {}, image: clean(b.image, 300), link: clean(b.link, 300), networks: (b.networks || []).filter(n => social.NETWORKS[n]), scheduledAt: b.scheduledAt, repeat: b.repeat || 'none', status: b.draft ? 'draft' : 'scheduled', results: {} });
          store.write('posts', posts); return json(res, 200, post);
        }
        if (req.method === 'DELETE') { store.write('posts', posts.filter(x => x.id !== seg[1])); return json(res, 200, { ok: true }); }
        if (req.method === 'POST' && seg[2] === 'publish') { await social.publish(post); store.write('posts', posts); notifyPost(post).catch(() => {}); return json(res, 200, post); }
      }
      if (seg[0] === 'upload' && req.method === 'POST') {
        const b = await readBody(req, 12 * 1024 * 1024);
        const m = String(b.data || '').match(/^data:(image\/(png|jpe?g|webp|gif));base64,(.+)$/);
        if (!m) return json(res, 400, { error: 'Поддерживаются PNG, JPG, WEBP, GIF' });
        const ext = m[2] === 'jpeg' ? 'jpg' : m[2];
        const name = `${new Date().toISOString().slice(0, 10)}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
        fs.mkdirSync(path.join(PUBLIC, 'uploads'), { recursive: true });
        fs.writeFileSync(path.join(PUBLIC, 'uploads', name), Buffer.from(m[3], 'base64'));
        return json(res, 200, { path: '/uploads/' + name });
      }
      if (seg[0] === 'test-telegram' && req.method === 'POST') {
        const ok = await notifyLead({ type: 'individual', name: 'Тест', contact: '@test', message: 'Проверка подключения из админ-панели', lang: 'ru', page: 'admin', createdAt: new Date().toISOString(), product: 'undecided' });
        return json(res, ok ? 200 : 500, { ok });
      }
      if (seg[0] === 'ai-draft' && req.method === 'POST') {
        if (!ai.aiEnabled()) return json(res, 400, { error: 'ИИ не подключён (нет ключа в .env)' });
        const b = await readBody(req);
        const r = await require('./lib/ai-draft').draft(clean(b.topic, 500), clean(b.network, 30), b.lang === 'en' ? 'en' : 'ru');
        return json(res, 200, { text: r });
      }
      return json(res, 404, { error: 'not found' });
    }

    // Admin UI & static
    if (req.method === 'GET' && (p === '/admin' || p.startsWith('/admin/'))) {
      if (p === '/admin') return send(res, 301, '', { Location: '/admin/' });
      if (serveStatic(req, res, ADMIN, p.replace(/^\/admin\/?/, '') || 'index.html')) return;
    }
    if (req.method === 'GET' && serveStatic(req, res, PUBLIC, p)) return;
    send(res, 404, '<!doctype html><meta charset="utf-8"><title>404</title><body style="background:#0b0b0c;color:#f3ede4;font-family:Georgia;display:grid;place-items:center;height:100vh"><div style="text-align:center"><h1 style="font-weight:400;font-size:64px">404</h1><a href="/" style="color:#c8a97e">← На главную / Home</a></div>', { 'Content-Type': MIME['.html'] });
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, e.code === 413 ? 413 : e.code === 400 ? 400 : 500, { error: e.code ? e.message : 'Server error' });
  }
});

if (require.main === module) {
  social.startScheduler(notifyPost);
  server.listen(PORT, () => {
    console.log(`✓ Site:  http://localhost:${PORT}/ru/`);
    console.log(`✓ Admin: http://localhost:${PORT}/admin/`);
    if (!ADMIN_PASSWORD) console.warn('! ADMIN_PASSWORD is not set — admin login disabled');
    if (!process.env.TELEGRAM_BOT_TOKEN) console.warn('! TELEGRAM_BOT_TOKEN is not set — leads are saved to data/leads.json only');
    if (!ai.aiEnabled()) console.warn('! No AI key — consultant runs in scripted mode');
  });
}

module.exports = { server, page };
