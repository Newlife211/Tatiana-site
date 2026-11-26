(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const view = $('#view');
  let token = localStorage.getItem('tk_admin') || '';
  let C = null; let dirty = false; let status = {}; let tab = 'dash';

  // ---------- API ----------
  async function api(method, url, body) {
    const r = await fetch('/api/admin/' + url, { method, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 401) { logout(); throw new Error('Сессия истекла'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Ошибка ' + r.status);
    return j;
  }
  function toast(msg, err) { const t = $('#toast'); t.textContent = msg; t.className = 'toast show' + (err ? ' err' : ''); clearTimeout(t._h); t._h = setTimeout(() => t.className = 'toast', 2600); }

  // ---------- path helpers ----------
  const get = (o, p) => p.split('.').reduce((a, k) => a == null ? a : a[k], o);
  function set(o, p, v) { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach((k, i) => { if (a[k] == null) a[k] = /^\d+$/.test(ks[i + 1]) ? [] : {}; a = a[k]; }); a[ks[ks.length - 1]] = v; }
  function markDirty() { dirty = true; $('#dirty').hidden = false; $('#save').disabled = false; }
  function bind(root = view) {
    $$('[data-path]', root).forEach(el => {
      const v = get(C, el.dataset.path);
      if (el.type === 'checkbox') el.checked = !!v; else el.value = v == null ? '' : v;
      el.addEventListener('input', () => {
        let val = el.type === 'checkbox' ? el.checked : el.value;
        if (el.dataset.num !== undefined) val = el.value === '' ? null : Number(el.value);
        set(C, el.dataset.path, val); markDirty();
      });
    });
    $$('[data-lines]', root).forEach(el => {
      const arr = get(C, el.dataset.lines) || []; const L = el.dataset.lang;
      el.value = arr.map(x => (typeof x === 'object' ? x[L] : x) || '').join('\n');
      el.addEventListener('input', () => {
        const lines = el.value.split('\n'); const cur = get(C, el.dataset.lines) || [];
        const n = Math.max(lines.length, ...[cur.length]);
        const next = [];
        for (let i = 0; i < n; i++) {
          const item = Object.assign({ ru: '', en: '' }, typeof cur[i] === 'object' ? cur[i] : {});
          item[L] = lines[i] != null ? lines[i] : '';
          if (item.ru || item.en) next.push(item);
        }
        set(C, el.dataset.lines, next); markDirty();
      });
    });
    $$('[data-upload]', root).forEach(btn => btn.addEventListener('click', () => pickImage(p => { set(C, btn.dataset.upload, p); markDirty(); render(); })));
  }
  const field = (label, path, type = 'text', attrs = '') => type === 'textarea'
    ? `<label class="f"><span>${label}</span><textarea data-path="${path}" ${attrs}></textarea></label>`
    : `<label class="f"><span>${label}</span><input type="${type}" data-path="${path}" ${type === 'number' ? 'data-num' : ''} ${attrs}></label>`;
  const bi = (label, path, type = 'text') => `<div class="grid g2">${field(label + ' · RU', path + '.ru', type)}${field(label + ' · EN', path + '.en', type)}</div>`;
  const lines = (label, path) => `<div class="grid g2"><label class="f"><span>${label} · RU (по строке)</span><textarea data-lines="${path}" data-lang="ru" rows="5"></textarea></label><label class="f"><span>${label} · EN</span><textarea data-lines="${path}" data-lang="en" rows="5"></textarea></label></div>`;

  function pickImage(cb) {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return;
      if (f.size > 8 * 1024 * 1024) return toast('Файл больше 8 МБ', true);
      const rd = new FileReader();
      rd.onload = async () => { try { const r = await api('POST', 'upload', { data: rd.result }); toast('Изображение загружено'); cb(r.path); } catch (e) { toast(e.message, true); } };
      rd.readAsDataURL(f);
    };
    inp.click();
  }

  // ---------- auth ----------
  function logout() { token = ''; localStorage.removeItem('tk_admin'); $('#app').hidden = true; $('#login').hidden = false; }
  $('#logout').onclick = e => { e.preventDefault(); logout(); };
  $('.login-box').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: e.target.password.value }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      token = j.token; localStorage.setItem('tk_admin', token); boot();
    } catch (err) { $('.login-box .err').textContent = err.message; }
  });

  async function boot() {
    try { [C, status] = await Promise.all([api('GET', 'content'), api('GET', 'status')]); }
    catch (e) { return logout(); }
    $('#login').hidden = true; $('#app').hidden = false; render(); refreshBadge();
  }
  async function refreshBadge() { try { const l = await api('GET', 'leads'); $('#newLeads').textContent = l.filter(x => x.status === 'new').length || ''; } catch (e) {} }

  $('#save').onclick = async () => {
    try { await api('PUT', 'content', C); dirty = false; $('#dirty').hidden = true; $('#save').disabled = true; toast('Сохранено — сайт обновлён'); }
    catch (e) { toast(e.message, true); }
  };
  addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  const TITLES = { dash: 'Обзор', leads: 'Заявки', posts: 'Автопостинг в соцсети', media: 'Медиа: события, выступления, эфиры', pricing: 'Услуги и цены', texts: 'Тексты сайта и SEO', faq: 'FAQ и отзывы', bot: 'ИИ-консультант', json: 'Расширенный редактор (JSON)' };
  $$('.side nav a').forEach(a => a.onclick = () => { tab = a.dataset.tab; $$('.side nav a').forEach(x => x.classList.toggle('on', x === a)); render(); });

  function render() { $('#tabTitle').textContent = TITLES[tab]; VIEWS[tab](); }

  // ---------- views ----------
  const VIEWS = {};

  VIEWS.dash = async () => {
    view.innerHTML = '<p class="muted">Загрузка…</p>';
    const [leads, posts] = await Promise.all([api('GET', 'leads'), api('GET', 'posts')]);
    const week = Date.now() - 7 * 864e5;
    const nets = Object.entries(status.networks || {}).map(([k, n]) => `<span class="chip ${n.enabled ? 'ok' : 'no'}">${n.enabled ? '●' : '○'} ${esc(n.label)}</span>`).join(' ');
    view.innerHTML = `
      <div class="grid g4">
        <div class="panel kpi"><b>${leads.filter(l => l.status === 'new').length}</b><span>новых заявок</span></div>
        <div class="panel kpi"><b>${leads.filter(l => new Date(l.createdAt) > week).length}</b><span>заявок за 7 дней</span></div>
        <div class="panel kpi"><b>${leads.filter(l => l.type === 'chat').length}</b><span>записей через ИИ-бота</span></div>
        <div class="panel kpi"><b>${posts.filter(p => p.status === 'scheduled').length}</b><span>постов в очереди</span></div>
      </div>
      <div class="grid g2" style="margin-top:16px">
        <div class="panel"><h3>Подключения</h3>
          <p class="row" style="margin-bottom:10px"><span class="chip ${status.telegramLeads ? 'ok' : 'err'}">${status.telegramLeads ? '●' : '○'} Заявки → Telegram-группа</span><span class="chip ${status.ai ? 'ok' : 'no'}">${status.ai ? '● ИИ: ' + esc(status.ai) : '○ ИИ не подключён (скриптовый режим)'}</span></p>
          <h4>Соцсети для автопостинга</h4><p class="row">${nets}</p>
          <p class="muted" style="margin:14px 0">Ключи настраиваются в файле <code>.env</code> на сервере (см. README).</p>
          <button class="b" id="testTg">Отправить тестовую заявку в Telegram</button>
        </div>
        <div class="panel"><h3>Последние заявки <a class="b sm" data-go="leads">Все →</a></h3>
          ${leads.slice(0, 6).map(l => `<div class="row between" style="padding:10px 0;border-bottom:1px solid var(--line)"><div><b>${esc(l.name)}</b> <span class="muted">· ${esc(l.contact)}</span><br><span class="muted">${esc(typeLabel(l.type))} · ${esc(l.product)}</span></div><span class="chip ${l.status === 'new' ? 'new' : ''}">${esc(statusLabel(l.status))}</span></div>`).join('') || '<p class="muted">Пока заявок нет</p>'}
        </div>
      </div>`;
    $('#testTg').onclick = async () => { try { await api('POST', 'test-telegram'); toast('Отправлено — проверьте группу'); } catch (e) { toast('Не отправилось: проверьте TELEGRAM_BOT_TOKEN и TELEGRAM_LEADS_CHAT_ID', true); } };
    $$('[data-go]').forEach(a => a.onclick = () => $(`.side nav a[data-tab=${a.dataset.go}]`).click());
  };

  const typeLabel = t => ({ contact: 'Форма', order: 'Онлайн-заказ', chat: 'ИИ-консультант', corporate: 'B2B-запрос' }[t] || t);
  const STATUSES = { new: 'Новая', work: 'В работе', booked: 'Консультация назначена', won: 'Клиент', lost: 'Отказ' };
  const statusLabel = s => STATUSES[s] || s;

  VIEWS.leads = async () => {
    const leads = await api('GET', 'leads');
    let filter = 'all';
    const draw = () => {
      const list = leads.filter(l => filter === 'all' || l.status === filter);
      view.innerHTML = `<div class="row between" style="margin-bottom:16px"><div class="row">${['all', ...Object.keys(STATUSES)].map(s => `<button class="b sm ${s === filter ? 'gold' : ''}" data-f="${s}">${s === 'all' ? 'Все' : STATUSES[s]} (${s === 'all' ? leads.length : leads.filter(l => l.status === s).length})</button>`).join('')}</div><button class="b sm" id="csv">Экспорт CSV</button></div>
      <div class="panel" style="padding:6px 12px;overflow:auto"><table><thead><tr><th>Дата</th><th>Клиент</th><th>Запрос</th><th>Источник</th><th>Статус</th><th></th></tr></thead><tbody>
      ${list.map(l => `<tr data-id="${esc(l.id)}"><td class="muted">${new Date(l.createdAt).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</td>
        <td><b>${esc(l.name)}</b><br>${esc(l.contact)}${l.company ? '<br><span class="muted">' + esc(l.company) + '</span>' : ''}</td>
        <td style="max-width:380px"><span class="chip">${esc(l.product)}</span> ${l.segment === 'b2b' ? '<span class="chip new">B2B</span>' : ''}<br>${esc(l.message || l.need || '')}${l.summary ? '<br><span class="muted">ИИ: ' + esc(l.summary) + '</span>' : ''}${l.date ? '<br><span class="muted">🗓 ' + esc(l.date) + '</span>' : ''}
          <textarea class="note" placeholder="Заметка…" rows="1" style="margin-top:8px;min-height:36px">${esc(l.note || '')}</textarea></td>
        <td class="muted">${esc(typeLabel(l.type))}<br>${esc(l.lang.toUpperCase())}${l.utm && l.utm.utm_source ? '<br>' + esc(l.utm.utm_source) : ''}</td>
        <td><select class="st">${Object.entries(STATUSES).map(([k, v]) => `<option value="${k}" ${k === l.status ? 'selected' : ''}>${v}</option>`).join('')}</select></td>
        <td><button class="b sm danger del">✕</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">Нет заявок</td></tr>'}
      </tbody></table></div>`;
      $$('[data-f]').forEach(b => b.onclick = () => { filter = b.dataset.f; draw(); });
      $$('tr[data-id]').forEach(tr => {
        const id = tr.dataset.id, l = leads.find(x => x.id === id);
        $('.st', tr).onchange = async e => { l.status = e.target.value; await api('PATCH', 'leads/' + id, { status: l.status }); toast('Статус обновлён'); refreshBadge(); };
        $('.note', tr).onchange = async e => { l.note = e.target.value; await api('PATCH', 'leads/' + id, { note: l.note }); toast('Заметка сохранена'); };
        $('.del', tr).onclick = async () => { if (!confirm('Удалить заявку?')) return; await api('DELETE', 'leads/' + id); leads.splice(leads.indexOf(l), 1); draw(); refreshBadge(); };
      });
      $('#csv').onclick = () => {
        const cols = ['createdAt', 'status', 'type', 'name', 'contact', 'company', 'product', 'format', 'date', 'message', 'need', 'summary', 'lang', 'note'];
        const csv = '﻿' + [cols.join(';'), ...leads.map(l => cols.map(c => '"' + String(l[c] || '').replace(/"/g, '""') + '"').join(';'))].join('\n');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'leads.csv'; a.click();
      };
    };
    draw();
  };

  // ----- autoposting -----
  const NET_LIMITS = { telegram: 4096, instagram: 2200, facebook: 63206, linkedin: 3000, vk: 16384 };
  VIEWS.posts = async () => {
    const posts = await api('GET', 'posts');
    const nets = status.networks || {};
    const local = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };
    let edit = null;
    const fresh = () => ({ text: '', texts: {}, image: '', link: '', networks: Object.keys(nets).filter(n => nets[n].enabled), scheduledAt: new Date(Date.now() + 3600e3).toISOString(), repeat: 'none' });
    let compose = fresh();
    const draw = () => {
      const p = edit || compose;
      const groups = {};
      posts.slice().sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt)).forEach(x => { const k = new Date(x.scheduledAt).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }); (groups[k] = groups[k] || []).push(x); });
      view.innerHTML = `<div class="grid g2">
        <div class="panel"><h3>${edit ? 'Редактировать пост' : 'Новый пост'} ${edit ? '<button class="b sm" id="cancel">Отмена</button>' : ''}</h3>
          <label class="f"><span>Текст поста</span><textarea id="pText" rows="9">${esc(p.text)}</textarea></label>
          <div class="counter" id="cnt"></div>
          <div class="row" style="margin:6px 0 14px"><input id="aiTopic" placeholder="Тема для ИИ, напр. «взгляд на переговорах»" style="flex:1"><select id="aiNet" style="width:auto">${Object.keys(NET_LIMITS).map(n => `<option>${n}</option>`).join('')}</select><button class="b sm" id="aiGo" ${status.ai ? '' : 'disabled title="Подключите ИИ-ключ"'}>✦ Сгенерировать</button></div>
          <details style="margin-bottom:12px"><summary class="muted" style="cursor:pointer">Отдельный текст для конкретной сети (необязательно)</summary>
            ${Object.keys(NET_LIMITS).map(n => `<label class="f" style="margin-top:10px"><span>${esc(nets[n] ? nets[n].label : n)}</span><textarea data-net="${n}" rows="3" placeholder="Если пусто — используется основной текст">${esc((p.texts || {})[n] || '')}</textarea></label>`).join('')}
          </details>
          <div class="grid g2"><label class="f"><span>Ссылка (необязательно)</span><input id="pLink" value="${esc(p.link)}" placeholder="https://…"></label>
          <label class="f"><span>Изображение</span><div class="row"><button class="b sm" id="pImgBtn">Загрузить</button>${p.image ? '<button class="b sm danger" id="pImgDel">Убрать</button>' : ''}</div></label></div>
          ${p.image ? `<img class="thumb" src="${esc(p.image)}" alt="">` : ''}
          <h4>Куда публиковать</h4>
          <div class="grid g3">${Object.entries(nets).map(([k, n]) => `<label class="net ${n.enabled ? '' : 'off'}" title="${n.enabled ? '' : 'Не подключено — добавьте ключи в .env'}"><input type="checkbox" value="${k}" ${p.networks.includes(k) ? 'checked' : ''}> ${esc(n.label)}</label>`).join('')}</div>
          <div class="grid g2" style="margin-top:14px"><label class="f"><span>Дата и время публикации</span><input type="datetime-local" id="pWhen" value="${local(p.scheduledAt)}"></label>
          <label class="f"><span>Повтор</span><select id="pRepeat">${[['none', 'Без повтора'], ['daily', 'Каждый день'], ['weekly', 'Каждую неделю'], ['monthly', 'Каждый месяц']].map(([v, l]) => `<option value="${v}" ${p.repeat === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
          <div class="row" style="margin-top:6px"><button class="b primary" id="pSchedule">${edit ? 'Сохранить' : 'Запланировать'}</button><button class="b" id="pNow">Опубликовать сейчас</button><button class="b" id="pDraft">В черновики</button></div>
        </div>
        <div><div class="panel"><h3>Календарь публикаций</h3>
          ${Object.keys(groups).length ? Object.entries(groups).map(([day, list]) => `<div class="day">${esc(day)}</div>` + list.map(x => `<div class="post" data-id="${esc(x.id)}">${x.image ? `<img src="${esc(x.image)}" alt="">` : '<div></div>'}
            <div><div class="row" style="margin-bottom:6px"><b>${new Date(x.scheduledAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</b>${statusChip(x.status)}${x.repeat && x.repeat !== 'none' ? '<span class="chip">↻ ' + esc(x.repeat) + '</span>' : ''}</div>
            <div class="txt">${esc(x.text)}</div>
            <div class="row" style="margin-top:8px">${(x.networks || []).map(n => { const r = (x.results || {})[n]; return `<span class="chip ${r ? (r.ok ? 'ok' : 'err') : ''}" title="${esc(r && r.error || '')}">${esc(n)}${r ? (r.ok ? ' ✓' : ' ✕') : ''}</span>`; }).join('')}</div></div>
            <div class="row" style="flex-direction:column;align-items:stretch"><button class="b sm ed">Изменить</button><button class="b sm pub">Сейчас</button><button class="b sm danger del">Удалить</button></div></div>`).join('')).join('') : '<p class="muted">Очередь пуста. Создайте первый пост слева.</p>'}
        </div></div></div>`;
      const txt = $('#pText');
      const count = () => { const n = txt.value.length; const over = $$('.net input:checked').some(c => n > NET_LIMITS[c.value]); $('#cnt').textContent = n + ' символов' + (over ? ' — превышен лимит одной из сетей' : ''); $('#cnt').className = 'counter' + (over ? ' over' : ''); };
      txt.oninput = count; count();
      const collect = draft => ({
        text: txt.value, link: $('#pLink').value, image: p.image, networks: $$('.net input:checked').map(c => c.value),
        texts: Object.fromEntries($$('[data-net]').filter(t => t.value.trim()).map(t => [t.dataset.net, t.value])),
        scheduledAt: new Date($('#pWhen').value).toISOString(), repeat: $('#pRepeat').value, draft
      });
      const save = async (draft, now) => {
        const b = collect(draft);
        if (!b.text.trim()) return toast('Добавьте текст', true);
        if (!b.networks.length && !draft) return toast('Выберите хотя бы одну сеть', true);
        if (b.networks.includes('instagram') && !b.image) return toast('Для Instagram нужно изображение', true);
        try {
          let saved = edit ? await api('PUT', 'posts/' + edit.id, b) : await api('POST', 'posts', b);
          if (now) { saved = await api('POST', 'posts/' + saved.id + '/publish'); toast('Статус: ' + saved.status); } else toast(draft ? 'Сохранено в черновики' : 'Пост запланирован');
          edit = null; compose = fresh(); VIEWS.posts();
        } catch (e) { toast(e.message, true); }
      };
      $('#pSchedule').onclick = () => save(false);
      $('#pDraft').onclick = () => save(true);
      $('#pNow').onclick = () => save(false, true);
      const keep = () => { const b = collect(false); delete b.draft; Object.assign(p, b); };
      $('#pImgBtn').onclick = () => pickImage(path => { keep(); p.image = path; draw(); });
      if ($('#pImgDel')) $('#pImgDel').onclick = () => { keep(); p.image = ''; draw(); };
      if ($('#cancel')) $('#cancel').onclick = () => { edit = null; draw(); };
      $('#aiGo').onclick = async () => {
        $('#aiGo').disabled = true; $('#aiGo').textContent = 'Пишу…';
        try { const r = await api('POST', 'ai-draft', { topic: $('#aiTopic').value, network: $('#aiNet').value }); txt.value = r.text; count(); } catch (e) { toast(e.message, true); }
        $('#aiGo').disabled = false; $('#aiGo').textContent = '✦ Сгенерировать';
      };
      $$('.post').forEach(el => {
        const x = posts.find(y => y.id === el.dataset.id);
        $('.ed', el).onclick = () => { edit = JSON.parse(JSON.stringify(x)); draw(); scrollTo(0, 0); };
        $('.pub', el).onclick = async () => { const r = await api('POST', 'posts/' + x.id + '/publish'); Object.assign(x, r); toast('Статус: ' + r.status); draw(); };
        $('.del', el).onclick = async () => { if (!confirm('Удалить пост?')) return; await api('DELETE', 'posts/' + x.id); posts.splice(posts.indexOf(x), 1); draw(); };
      });
    };
    draw();
  };
  const statusChip = s => `<span class="chip ${s === 'published' ? 'ok' : s === 'failed' ? 'err' : s === 'scheduled' ? 'new' : ''}">${({ scheduled: 'Запланирован', published: 'Опубликован', partial: 'Частично', failed: 'Ошибка', draft: 'Черновик', publishing: 'Публикуется…' })[s] || s}</span>`;

  // ----- media -----
  VIEWS.media = () => {
    const items = C.media.items;
    const types = { event: 'Событие', talk: 'Выступление', live: 'Эфир', interview: 'Интервью', article: 'Статья' };
    view.innerHTML = `<div class="panel" style="margin-bottom:16px"><div class="grid g2">${bi('Заголовок раздела', 'media.title')}${bi('Подзаголовок', 'media.subtitle')}</div></div>
      <div class="row between" style="margin-bottom:12px"><p class="muted">Материалы сортируются на сайте по дате (новые сверху). Не забудьте нажать «Сохранить на сайте».</p><button class="b gold" id="addM">+ Добавить материал</button></div>
      ${items.map((m, i) => `<details class="card-edit" ${m._new ? 'open' : ''}><summary><span>${esc(m.title.ru || 'Без названия')} <span class="muted" style="font:13px var(--sans)">· ${esc(types[m.type] || m.type)} · ${esc(m.date)}</span></span><button class="b sm danger" data-del="${i}">Удалить</button></summary>
        <div class="grid g3"><label class="f"><span>Тип</span><select data-path="media.items.${i}.type">${Object.entries(types).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>${field('Дата', `media.items.${i}.date`, 'date')}<label class="f"><span>Изображение</span><div class="row"><button class="b sm" data-upload="media.items.${i}.image">Загрузить</button><input data-path="media.items.${i}.image" placeholder="/uploads/…"></div></label></div>
        ${m.image ? `<img class="thumb" style="max-width:260px" src="${esc(m.image)}" alt="">` : ''}
        ${bi('Заголовок', `media.items.${i}.title`)}${bi('Описание', `media.items.${i}.text`, 'textarea')}
        <div class="grid g2">${field('Ссылка (пост, статья, страница события)', `media.items.${i}.url`, 'url')}${field('Видео (YouTube, VK Видео, Telegram)', `media.items.${i}.video`, 'url')}</div>
      </details>`).join('')}`;
    bind();
    $('#addM').onclick = () => { items.unshift({ id: 'm' + Date.now(), type: 'event', date: new Date().toISOString().slice(0, 10), image: '', url: '', video: '', title: { ru: '', en: '' }, text: { ru: '', en: '' }, _new: true }); markDirty(); render(); };
    $$('[data-del]').forEach(b => b.onclick = e => { e.preventDefault(); if (confirm('Удалить материал?')) { items.splice(+b.dataset.del, 1); markDirty(); render(); } });
  };

  // ----- pricing -----
  VIEWS.pricing = () => {
    const card = (path, it, i, corp) => `<details class="card-edit"><summary><span>${esc(it.name.ru)} <span class="muted" style="font:14px var(--sans)">· ${it.price == null ? 'по запросу' : (it.priceFrom ? 'от ' : '') + esc(it.price) + ' €'}${it.featured ? ' · ★' : ''}</span></span><button class="b sm danger" data-del="${path}|${i}">Удалить</button></summary>
      <div class="grid g4">${field('ID (латиницей)', `${path}.${i}.id`)}${field('Цена, € (пусто — «по запросу»)', `${path}.${i}.price`, 'number')}<label class="f"><span>«от» перед ценой</span><input type="checkbox" data-path="${path}.${i}.priceFrom"></label><label class="f"><span>Выделить карточку</span><input type="checkbox" data-path="${path}.${i}.featured"></label></div>
      ${bi('Название', `${path}.${i}.name`)}${corp ? '' : bi('Подзаголовок', `${path}.${i}.sub`) + bi('Метка (Diagnostics…)', `${path}.${i}.tag`) + bi('Цепляющая фраза', `${path}.${i}.hook`)}${bi('Описание', `${path}.${i}.lead`, 'textarea')}${bi('Длительность', `${path}.${i}.duration`)}${corp ? '' : bi('Формат', `${path}.${i}.format`)}
      ${lines('Что входит', `${path}.${i}.features`)}
      ${corp ? '' : bi('Результат (в «Подробнее»)', `${path}.${i}.result`, 'textarea') + '<p class="muted" style="margin-bottom:12px">Этапы программы (DECODE, STABILIZE…) редактируются во вкладке JSON: programs → items → stages.</p>'}
      ${corp ? '' : field('Ссылка на онлайн-оплату (Stripe / Paysera / ЮKassa) — после заявки появится кнопка «Оплатить»', `${path}.${i}.payLink`, 'url')}
    </details>`;
    const blank = corp => ({ id: 'new-' + Date.now().toString(36), name: { ru: 'Новая услуга', en: 'New service' }, sub: { ru: '', en: '' }, hook: { ru: '', en: '' }, result: { ru: '', en: '' }, stages: [], tag: { ru: '', en: '' }, lead: { ru: '', en: '' }, duration: { ru: '', en: '' }, format: { ru: '', en: '' }, price: 0, priceFrom: corp, features: [], featured: false, payLink: '' });
    view.innerHTML = `
      <div class="panel" style="margin-bottom:16px"><h3>Индивидуальные программы <button class="b sm gold" data-add="programs.items">+ Программа</button></h3>${bi('Заголовок', 'programs.title')}${bi('Подзаголовок', 'programs.subtitle', 'textarea')}</div>
      ${C.programs.items.map((it, i) => card('programs.items', it, i, false)).join('')}
      <div class="panel" style="margin-bottom:16px"><h3>С чего начать?</h3>${C.programs.start.items.map((x, i) => bi('Подсказка ' + (i + 1) + ' (' + esc(x.product) + ')', `programs.start.items.${i}.text`)).join('')}</div>
      <div class="panel" style="margin:28px 0 16px"><h3>Корпоративные тарифы <button class="b sm gold" data-add="corporate.tiers">+ Тариф</button></h3>${bi('Заголовок', 'corporate.title')}${bi('Подзаголовок', 'corporate.subtitle', 'textarea')}</div>
      ${C.corporate.tiers.map((it, i) => card('corporate.tiers', it, i, true)).join('')}
      <div class="panel"><h3>Дополнительные форматы <button class="b sm gold" id="addX">+ Формат</button></h3>
        ${C.corporate.extras.map((x, i) => `<div class="grid g4" style="align-items:end">${field('Название RU', `corporate.extras.${i}.name.ru`)}${field('Название EN', `corporate.extras.${i}.name.en`)}${field('Цена, € (пусто — без цены)', `corporate.extras.${i}.price`, 'number')}<div class="row">${field('Ед. RU', `corporate.extras.${i}.unit.ru`)}${field('EN', `corporate.extras.${i}.unit.en`)}<button class="b sm danger" data-xdel="${i}">✕</button></div></div>`).join('')}
      </div>`;
    bind();
    $$('[data-add]').forEach(b => b.onclick = () => { get(C, b.dataset.add).push(blank(b.dataset.add.startsWith('corp'))); markDirty(); render(); });
    $$('[data-del]').forEach(b => b.onclick = e => { e.preventDefault(); const [p, i] = b.dataset.del.split('|'); if (confirm('Удалить?')) { get(C, p).splice(+i, 1); markDirty(); render(); } });
    $('#addX').onclick = () => { C.corporate.extras.push({ name: { ru: '', en: '' }, price: null, unit: { ru: '', en: '' } }); markDirty(); render(); };
    $$('[data-xdel]').forEach(b => b.onclick = () => { C.corporate.extras.splice(+b.dataset.xdel, 1); markDirty(); render(); });
  };

  // ----- texts & SEO -----
  VIEWS.texts = () => {
    const P = (title, body) => `<div class="panel" style="margin-bottom:16px"><h3>${title}</h3>${body}</div>`;
    view.innerHTML =
      P('SEO', `${field('Title RU (до 70 символов)', 'seo.ru.title')}${field('Description RU (до 160)', 'seo.ru.description', 'textarea')}${field('Keywords RU', 'seo.ru.keywords')}${field('Title EN', 'seo.en.title')}${field('Description EN', 'seo.en.description', 'textarea')}${field('Keywords EN', 'seo.en.keywords')}`) +
      P('Бренд, контакты и соцсети', `<div class="grid g3">${field('Имя (латиницей)', 'site.name')}${field('Слоган', 'site.tagline')}${field('Адрес сайта (для SEO)', 'site.url', 'url')}${field('E-mail', 'site.email', 'email')}${field('Телефон', 'site.phone')}</div>${bi('Город', 'site.city')}<h4>Соцсети — пустые ссылки на сайте не показываются</h4><div class="grid g3">${C.socials.map((s, i) => field(s.label, `socials.${i}.url`, 'url')).join('')}</div>`) +
      P('01 · Первый экран', `${bi('Надзаголовок', 'hero.eyebrow')}${bi('Заголовок (*в звёздочках* — курсив)', 'hero.title')}${bi('Подзаголовок', 'hero.subtitle', 'textarea')}${bi('Кнопка 1', 'hero.cta1')}${bi('Кнопка 2', 'hero.cta2')}<h4>Цифры</h4>${C.stats.map((s, i) => `<div class="grid g3">${field('Значение', `stats.${i}.value`)}${field('Подпись RU', `stats.${i}.label.ru`)}${field('Подпись EN', `stats.${i}.label.en`)}</div>`).join('')}`) +
      P('02 · Проблема', `${bi('Заголовок', 'problem.title', 'textarea')}${bi('Текст', 'problem.text', 'textarea')}${lines('Пункты', 'problem.points')}${bi('Вывод', 'problem.punchline')}`) +
      P('03 · Авторская система', `${bi('Цитата над заголовком', 'system.kicker')}${bi('Описание', 'system.subtitle', 'textarea')}${bi('Девиз', 'system.motto')}${C.system.pillars.map((p, i) => bi(p.key + ' — название', `system.pillars.${i}.title`) + bi(p.key + ' — текст', `system.pillars.${i}.text`, 'textarea')).join('')}`) +
      P('04 · Почему это влияет на бизнес', `${bi('Заголовок', 'business.title')}${bi('Текст', 'business.text', 'textarea')}${lines('Цепочка (4 шага)', 'business.chain')}${bi('Заголовок списка', 'business.costTitle')}${lines('Цена ошибки', 'business.costs')}${bi('Вывод', 'business.invest')}${lines('Тезисы-цитаты', 'business.theses')}`) +
      P('05 · Для кого', `${bi('Заголовок', 'audience.title')}${bi('Текст', 'audience.text', 'textarea')}${lines('Аудитория', 'audience.primary')}${bi('Блок HR — заголовок', 'audience.hrTitle')}${bi('Блок HR — текст', 'audience.hrText', 'textarea')}`) +
      P('06 · Метод', `${bi('Заголовок', 'methodology.title')}${bi('Текст', 'methodology.text', 'textarea')}${C.methodology.tools.map((x, i) => field('Инструмент ' + (i + 1) + ' — название', `methodology.tools.${i}.key`) + bi('Описание', `methodology.tools.${i}.text`)).join('')}<h4>Параметры диагностики</h4>${C.methodology.params.map((p, i) => `<div class="grid g3">${field('Параметр', `methodology.params.${i}.key`)}${field('RU', `methodology.params.${i}.label.ru`)}${field('EN', `methodology.params.${i}.label.en`)}</div>`).join('')}<p class="muted">Карта инструментов по программам — во вкладке JSON (methodology → map).</p>`) +
      P('07 · Результаты', `${bi('Заголовок', 'results.title')}${bi('Вступление', 'results.intro', 'textarea')}${lines('Пункты', 'results.items')}${bi('Цель', 'results.goal', 'textarea')}`) +
      P('Процесс', C.process.steps.map((s, i) => bi('Шаг ' + (i + 1), `process.steps.${i}.title`) + bi('Описание', `process.steps.${i}.text`)).join('')) +
      P('Обо мне', `${bi('Роль', 'about.role', 'textarea')}${C.about.paragraphs.map((p, i) => bi('Абзац ' + (i + 1), `about.paragraphs.${i}`, 'textarea')).join('')}${bi('Заголовок опыта', 'about.experienceTitle')}<label class="f"><span>Компании (через запятую)</span><input id="companies" value="${esc((C.about.companies || []).join(', '))}"></label>${lines('Факты (чипсы)', 'about.facts')}${bi('Цитата', 'about.quote')}`) +
      P('Финальный призыв', `${bi('Заголовок', 'cta.title', 'textarea')}${bi('Текст', 'cta.text')}${bi('Кнопка', 'cta.button')}`);
    bind();
    $('#companies').oninput = e => { C.about.companies = e.target.value.split(',').map(x => x.trim()).filter(Boolean); markDirty(); };
  };

  // ----- FAQ & testimonials -----
  VIEWS.faq = () => {
    C.testimonials = C.testimonials || [];
    view.innerHTML = `<div class="panel" style="margin-bottom:16px"><h3>FAQ <button class="b sm gold" id="addQ">+ Вопрос</button></h3><p class="muted" style="margin-bottom:12px">Вопросы попадают в разметку FAQPage — Google может показывать их прямо в поиске.</p>
      ${C.faq.map((f, i) => `<div class="card-edit">${bi('Вопрос', `faq.${i}.q`)}${bi('Ответ', `faq.${i}.a`, 'textarea')}<button class="b sm danger" data-qdel="${i}">Удалить</button></div>`).join('')}</div>
      <div class="panel"><h3>Отзывы <button class="b sm gold" id="addT">+ Отзыв</button></h3><p class="muted" style="margin-bottom:12px">Раздел появится на сайте, когда будет хотя бы один отзыв. Публикуйте только реальные отзывы с согласия клиента.</p>
      ${C.testimonials.map((t, i) => `<div class="card-edit">${bi('Имя', `testimonials.${i}.name`)}${bi('Должность / компания', `testimonials.${i}.role`)}${bi('Текст', `testimonials.${i}.text`, 'textarea')}<button class="b sm danger" data-tdel="${i}">Удалить</button></div>`).join('')}</div>`;
    bind();
    $('#addQ').onclick = () => { C.faq.push({ q: { ru: '', en: '' }, a: { ru: '', en: '' } }); markDirty(); render(); };
    $('#addT').onclick = () => { C.testimonials.push({ name: { ru: '', en: '' }, role: { ru: '', en: '' }, text: { ru: '', en: '' } }); markDirty(); render(); };
    $$('[data-qdel]').forEach(b => b.onclick = () => { C.faq.splice(+b.dataset.qdel, 1); markDirty(); render(); });
    $$('[data-tdel]').forEach(b => b.onclick = () => { C.testimonials.splice(+b.dataset.tdel, 1); markDirty(); render(); });
  };

  // ----- bot -----
  VIEWS.bot = () => {
    view.innerHTML = `<div class="grid g2"><div class="panel"><h3>Настройки</h3>
      <p class="row" style="margin-bottom:14px"><span class="chip ${status.ai ? 'ok' : 'no'}">${status.ai ? '● ' + esc(status.ai) : '○ Скриптовый режим — добавьте ANTHROPIC_API_KEY или OPENAI_API_KEY'}</span></p>
      ${bi('Имя консультанта', 'bot.name')}${bi('Приветствие', 'bot.greeting', 'textarea')}${lines('Быстрые кнопки', 'bot.quick')}
      <p class="muted">Бот отвечает на основе контента сайта: программ, цен, FAQ и текстов «Обо мне». Меняете цены здесь — бот сразу знает новые. Готовые записи приходят в Telegram-группу вместе с диалогом и резюме.</p></div>
      <div class="panel"><h3>Тест диалога</h3><div id="tlog" style="height:380px;overflow:auto;display:flex;flex-direction:column;gap:8px;margin-bottom:10px"></div>
      <form id="tf" class="row"><input name="m" placeholder="Напишите как клиент…" style="flex:1"><button class="b primary">→</button></form><p class="muted" style="margin-top:8px;font-size:12px">Тест работает с сохранённой версией контента. Если дойти до записи — придёт настоящая заявка.</p></div></div>`;
    bind();
    const sid = 'admin-' + Date.now();
    const add = (t, me) => { const d = document.createElement('div'); d.textContent = t; d.style.cssText = `align-self:${me ? 'flex-end' : 'flex-start'};background:${me ? 'var(--ivory)' : 'var(--ink3)'};color:${me ? 'var(--ink)' : 'inherit'};padding:10px 14px;border-radius:14px;max-width:85%;white-space:pre-wrap`; $('#tlog').append(d); $('#tlog').scrollTop = 1e6; };
    add(C.bot.greeting.ru);
    $('#tf').onsubmit = async e => { e.preventDefault(); const m = e.target.m.value.trim(); if (!m) return; e.target.m.value = ''; add(m, true);
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: sid, message: m, lang: 'ru', page: 'admin-test' }) }).then(r => r.json()); add(r.reply + (r.booked ? '\n\n✅ Заявка отправлена в Telegram' : '')); };
  };

  // ----- JSON -----
  VIEWS.json = () => {
    view.innerHTML = `<div class="panel"><p class="muted" style="margin-bottom:12px">Полный контент сайта. Для опытных пользователей: ошибка в структуре может сломать страницу. Перед каждым сохранением сервер делает резервную копию (data/backups).</p><textarea id="js" rows="30" style="font:12px/1.5 ui-monospace,monospace">${esc(JSON.stringify(C, null, 2))}</textarea><div class="row" style="margin-top:12px"><button class="b primary" id="apply">Применить</button></div></div>`;
    $('#apply').onclick = () => { try { C = JSON.parse($('#js').value); markDirty(); toast('Применено — нажмите «Сохранить на сайте»'); } catch (e) { toast('Ошибка JSON: ' + e.message, true); } };
  };

  if (token) boot(); else $('#login').hidden = false;
})();
