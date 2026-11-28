'use strict';
// End-to-end smoke test: boots the server on a random port and exercises public + admin APIs.
process.env.ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'test-pass';
process.env.PORT = 0;
const { server } = require('../server');
const assert = require('assert');
server.listen(0, async () => {
  const base = 'http://127.0.0.1:' + server.address().port;
  const j = async (m, u, b, t) => { const r = await fetch(base + u, { method: m, headers: Object.assign({ 'Content-Type': 'application/json' }, t ? { Authorization: 'Bearer ' + t } : {}), body: b ? JSON.stringify(b) : undefined }); return { s: r.status, b: await r.json().catch(() => null) }; };
  try {
    for (const l of ['ru', 'en']) { const r = await fetch(base + '/' + l + '/'); const h = await r.text(); assert.equal(r.status, 200); assert(h.includes('application/ld+json') && h.includes('hreflang')); }
    assert((await (await fetch(base + '/sitemap.xml')).text()).includes('<loc>'));
    assert((await (await fetch(base + '/robots.txt')).text()).includes('Sitemap'));
    assert.equal((await fetch(base + '/img/hero.webp')).status, 200);
    assert.equal((await fetch(base + '/../server.js')).status, 404);
    let r = await j('POST', '/api/lead', { name: 'Тест', contact: '+37060000000', product: 'presence-code', type: 'order', lang: 'ru', consent: true }); assert.equal(r.s, 200);
    r = await j('POST', '/api/lead', { name: 'Тест', contact: '+37060000000', product: 'case-lab', type: 'corporate', company: 'ACME', lang: 'ru' }); assert.equal(r.s, 400, 'consent required');
    for (const pg of ['individual/presence-advisory', 'business/case-lab', 'methodology', 'about', 'cases', 'media', 'contact', 'privacy']) assert.equal((await fetch(base + '/en/' + pg + '/')).status, 200, pg);
    assert.equal((await fetch(base + '/ru/nope/')).status, 404);
    r = await j('POST', '/api/lead', { name: '', contact: '' }); assert.equal(r.s, 400);
    const sid = 'smoke' + Date.now();
    for (const m of ['Для себя', 'Скоро важные переговоры', 'Да, передать запрос', 'Анна', '@anna_test']) r = await j('POST', '/api/chat', { sessionId: sid, message: m, lang: 'ru' });
    assert.equal(r.b.booked, true, 'chat should book');
    assert.equal((await j('POST', '/api/admin/login', { password: 'wrong' })).s, 401);
    const tok = (await j('POST', '/api/admin/login', { password: process.env.ADMIN_PASSWORD })).b.token; assert(tok);
    assert.equal((await j('GET', '/api/admin/content')).s, 401);
    const c = (await j('GET', '/api/admin/content', null, tok)).b; c.hero.title.ru = c.hero.title.ru; assert.equal((await j('PUT', '/api/admin/content', c, tok)).s, 200);
    const leads = (await j('GET', '/api/admin/leads', null, tok)).b; assert(leads.length >= 2);
    const post = (await j('POST', '/api/admin/posts', { text: 'Тестовый пост', networks: ['telegram'], scheduledAt: new Date(Date.now() + 864e5).toISOString() }, tok)).b;
    const pub = (await j('POST', '/api/admin/posts/' + post.id + '/publish', null, tok)).b; assert(['failed', 'published'].includes(pub.status));
    await j('DELETE', '/api/admin/posts/' + post.id, null, tok);
    console.log('✓ All smoke tests passed');
  } catch (e) { console.error('✗', e); process.exitCode = 1; }
  server.close(); process.exit();
});
