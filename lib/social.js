'use strict';
// Social auto-posting: Telegram channel, VK, Facebook Page, Instagram Business, LinkedIn.
// Each network is enabled when its env vars are present. Scheduler runs every minute.

const fs = require('fs');
const path = require('path');
const tg = require('./telegram');
const store = require('./store');

const GRAPH = 'https://graph.facebook.com/' + (process.env.FB_GRAPH_VERSION || 'v21.0');
const PUBLIC = path.join(__dirname, '..', 'public');

function siteUrl() { return (process.env.SITE_URL || '').replace(/\/$/, ''); }
function publicUrl(p) { return !p ? '' : /^https?:/.test(p) ? p : siteUrl() + (p.startsWith('/') ? p : '/' + p); }
function localPath(p) { if (!p || /^https?:/.test(p)) return null; const f = path.join(PUBLIC, path.normalize(p).replace(/^(\.\.[/\\])+/, '')); return f.startsWith(PUBLIC) && fs.existsSync(f) ? f : null; }

const NETWORKS = {
  telegram: {
    label: 'Telegram-канал',
    enabled: () => !!(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHANNEL_ID),
    async post({ text, image, link }) {
      const body = tg.escHtml(text) + (link ? `\n\n<a href="${tg.escHtml(link)}">${tg.escHtml(link)}</a>` : '');
      const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHANNEL_ID;
      if (image) {
        if (body.length <= 1024) { const r = await tg.sendPhoto(token, chat, localPath(image) || publicUrl(image), body); return String(r.message_id); }
        await tg.sendPhoto(token, chat, localPath(image) || publicUrl(image), '');
      }
      const r = await tg.sendMessage(token, chat, body, { disable_web_page_preview: false });
      return String(r.message_id);
    }
  },
  vk: {
    label: 'ВКонтакте',
    enabled: () => !!(process.env.VK_TOKEN && process.env.VK_GROUP_ID),
    async post({ text, image, link }) {
      const v = '5.199', token = process.env.VK_TOKEN, gid = String(process.env.VK_GROUP_ID).replace('-', '');
      const vk = async (method, params) => {
        const r = await fetch(`https://api.vk.com/method/${method}`, { method: 'POST', body: new URLSearchParams(Object.assign({ access_token: token, v }, params)) });
        const j = await r.json(); if (j.error) throw new Error('VK ' + method + ': ' + j.error.error_msg); return j.response;
      };
      const attachments = [];
      const lp = localPath(image);
      if (lp) {
        const srv = await vk('photos.getWallUploadServer', { group_id: gid });
        const fd = new FormData(); fd.append('photo', new Blob([fs.readFileSync(lp)]), path.basename(lp));
        const up = await (await fetch(srv.upload_url, { method: 'POST', body: fd })).json();
        const saved = await vk('photos.saveWallPhoto', { group_id: gid, photo: up.photo, server: up.server, hash: up.hash });
        attachments.push(`photo${saved[0].owner_id}_${saved[0].id}`);
      }
      if (link) attachments.push(link);
      const r = await vk('wall.post', { owner_id: '-' + gid, from_group: 1, message: text, attachments: attachments.join(',') });
      return String(r.post_id);
    }
  },
  facebook: {
    label: 'Facebook',
    enabled: () => !!(process.env.FB_PAGE_ID && process.env.FB_PAGE_TOKEN),
    async post({ text, image, link }) {
      const id = process.env.FB_PAGE_ID, token = process.env.FB_PAGE_TOKEN;
      const ep = image ? `${GRAPH}/${id}/photos` : `${GRAPH}/${id}/feed`;
      const params = image ? { url: publicUrl(image), caption: text + (link ? '\n\n' + link : ''), access_token: token } : { message: text, link: link || undefined, access_token: token };
      const r = await fetch(ep, { method: 'POST', body: new URLSearchParams(JSON.parse(JSON.stringify(params))) });
      const j = await r.json(); if (j.error) throw new Error('Facebook: ' + j.error.message);
      return String(j.post_id || j.id);
    }
  },
  instagram: {
    label: 'Instagram',
    enabled: () => !!(process.env.IG_USER_ID && process.env.FB_PAGE_TOKEN),
    async post({ text, image, link }) {
      if (!image) throw new Error('Instagram требует изображение');
      if (!siteUrl()) throw new Error('Для Instagram нужен SITE_URL — картинка должна быть доступна по публичной ссылке');
      const id = process.env.IG_USER_ID, token = process.env.FB_PAGE_TOKEN;
      const caption = text + (link ? '\n\n' + link : '');
      const c = await (await fetch(`${GRAPH}/${id}/media`, { method: 'POST', body: new URLSearchParams({ image_url: publicUrl(image), caption, access_token: token }) })).json();
      if (c.error) throw new Error('Instagram: ' + c.error.message);
      // wait for container to be ready
      for (let i = 0; i < 10; i++) {
        const s = await (await fetch(`${GRAPH}/${c.id}?fields=status_code&access_token=${encodeURIComponent(token)}`)).json();
        if (s.status_code === 'FINISHED') break;
        if (s.status_code === 'ERROR') throw new Error('Instagram: ошибка обработки изображения');
        await new Promise(r => setTimeout(r, 3000));
      }
      const p = await (await fetch(`${GRAPH}/${id}/media_publish`, { method: 'POST', body: new URLSearchParams({ creation_id: c.id, access_token: token }) })).json();
      if (p.error) throw new Error('Instagram: ' + p.error.message);
      return String(p.id);
    }
  },
  linkedin: {
    label: 'LinkedIn',
    enabled: () => !!(process.env.LINKEDIN_TOKEN && process.env.LINKEDIN_AUTHOR_URN),
    async post({ text, image, link }) {
      const headers = { Authorization: 'Bearer ' + process.env.LINKEDIN_TOKEN, 'Content-Type': 'application/json', 'X-Restli-Protocol-Version': '2.0.0', 'LinkedIn-Version': process.env.LINKEDIN_VERSION || '202410' };
      const author = process.env.LINKEDIN_AUTHOR_URN;
      const body = { author, commentary: text.replace(/[(){}\[\]<>@|~_*#]/g, m => '\\' + m), visibility: 'PUBLIC', distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] }, lifecycleState: 'PUBLISHED', isReshareDisabledByAuthor: false };
      const lp = localPath(image);
      if (lp) {
        const init = await (await fetch('https://api.linkedin.com/rest/images?action=initializeUpload', { method: 'POST', headers, body: JSON.stringify({ initializeUploadRequest: { owner: author } }) })).json();
        if (!init.value) throw new Error('LinkedIn: не удалось загрузить изображение');
        await fetch(init.value.uploadUrl, { method: 'PUT', headers: { Authorization: headers.Authorization }, body: fs.readFileSync(lp) });
        body.content = { media: { id: init.value.image } };
      } else if (link) {
        body.content = { article: { source: link, title: text.slice(0, 100) } };
      }
      const r = await fetch('https://api.linkedin.com/rest/posts', { method: 'POST', headers, body: JSON.stringify(body) });
      if (!r.ok) throw new Error('LinkedIn: ' + r.status + ' ' + (await r.text()).slice(0, 200));
      return r.headers.get('x-restli-id') || 'ok';
    }
  }
};

function status() {
  return Object.fromEntries(Object.entries(NETWORKS).map(([k, n]) => [k, { label: n.label, enabled: n.enabled() }]));
}

function textFor(post, network) {
  if (post.texts && post.texts[network]) return post.texts[network];
  return post.text || '';
}

async function publish(post) {
  post.results = post.results || {};
  const targets = (post.networks || []).filter(n => NETWORKS[n] && !(post.results[n] && post.results[n].ok));
  for (const n of targets) {
    try {
      if (!NETWORKS[n].enabled()) throw new Error('Сеть не подключена (нет ключей в .env)');
      const id = await NETWORKS[n].post({ text: textFor(post, n), image: post.image, link: post.link });
      post.results[n] = { ok: true, id, at: new Date().toISOString() };
    } catch (e) {
      post.results[n] = { ok: false, error: String(e.message || e).slice(0, 300), at: new Date().toISOString() };
    }
  }
  const all = (post.networks || []).map(n => post.results[n] && post.results[n].ok);
  post.status = all.length && all.every(Boolean) ? 'published' : all.some(Boolean) ? 'partial' : 'failed';
  post.publishedAt = new Date().toISOString();
  return post;
}

let running = false;
async function tick(notify) {
  if (running) return; running = true;
  try {
    const posts = store.read('posts', []);
    const now = Date.now();
    const due = posts.filter(p => p.status === 'scheduled' && new Date(p.scheduledAt).getTime() <= now);
    for (const p of due) {
      p.status = 'publishing'; store.write('posts', posts);
      await publish(p);
      store.write('posts', posts);
      if (notify) notify(p).catch(() => {});
      // repeat support: weekly / daily recurring posts
      if (p.repeat && p.repeat !== 'none') {
        const next = new Date(p.scheduledAt);
        next.setDate(next.getDate() + (p.repeat === 'daily' ? 1 : p.repeat === 'weekly' ? 7 : 30));
        const copy = Object.assign({}, p, { id: p.id.split('_r')[0] + '_r' + Date.now().toString(36), status: 'scheduled', scheduledAt: next.toISOString(), results: {}, publishedAt: null });
        posts.unshift(copy); store.write('posts', posts);
      }
    }
  } catch (e) { console.error('[scheduler]', e); }
  finally { running = false; }
}

function startScheduler(notify) {
  // Recover posts stuck in "publishing" after a restart
  const posts = store.read('posts', []);
  let changed = false;
  posts.forEach(p => { if (p.status === 'publishing') { p.status = 'scheduled'; changed = true; } });
  if (changed) store.write('posts', posts);
  setInterval(() => tick(notify), 60 * 1000).unref();
  setTimeout(() => tick(notify), 5000).unref();
}

module.exports = { NETWORKS, status, publish, startScheduler, tick };
