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

  const TITLES = { dash: 'Обзор', leads: 'Заявки', posts: 'Автопостинг в соцсети', media: 'Медиа: события, выступления, эфиры', pricing: 'Услуги и цены', texts: 'Тексты сайта и SEO', faq: 'FAQ', cases: 'Кейсы (Cases & Results)', bot: 'BIS Assistant', json: 'Расширенный редактор (JSON)' };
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

  const typeLabel = t => ({ individual: 'Индивидуально', contact: 'Форма', order: 'Запрос программы', chat: 'BIS Assistant', corporate: 'Корпоративный', speaker: 'Выступление' }[t] || t);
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
      <div class="row between" style="margin-bottom:12px"><p class="muted">Указывайте только реальные даты и события. Без фото на сайте показывается аккуратная заглушка «Фото мероприятия будет добавлено».</p><button class="b gold" id="addM">+ Добавить материал</button></div>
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
    const pCard = (it, i) => { const path = 'programs.items'; return `<details class="card-edit"><summary><span>${esc(it.name.ru)} <span class="muted" style="font:14px var(--sans)">· ${it.priceFrom ? 'от ' : ''}${esc(it.price)} €${it.flagship ? ' · флагман' : ''}${it.recommended ? ' · точка входа' : ''}</span></span></summary>
      <div class="grid g4">${field('ID (латиницей)', `${path}.${i}.id`)}${field('Цена, €', `${path}.${i}.price`, 'number')}<label class="f"><span>«от» перед ценой</span><input type="checkbox" data-path="${path}.${i}.priceFrom"></label><label class="f"><span>Флагман / точка входа</span><span class="row"><input type="checkbox" data-path="${path}.${i}.flagship"> флагман <input type="checkbox" data-path="${path}.${i}.recommended"> вход</span></label></div>
      ${bi('Название', `${path}.${i}.name`)}${bi('Подзаголовок', `${path}.${i}.sub`)}${bi('Метка', `${path}.${i}.tag`)}${bi('Цепляющая фраза', `${path}.${i}.hook`)}${bi('Коротко (для карточки)', `${path}.${i}.short`)}
      ${bi('Длительность (карточка)', `${path}.${i}.duration`)}${bi('Формат (страница программы)', `${path}.${i}.format`)}
      ${it.intro.map((p, j) => bi('Описание · абзац ' + (j + 1), `${path}.${i}.intro.${j}`, 'textarea')).join('')}
      ${lines('Ситуации (если есть)', `${path}.${i}.situations`)}${lines('Что входит', `${path}.${i}.includes`)}${lines('Что вы получите', `${path}.${i}.outcomes`)}${bi('Итоговая фраза', `${path}.${i}.result`, 'textarea')}
      ${field('Ссылка на онлайн-оплату (появится кнопка «Оплатить» после заявки)', `${path}.${i}.payLink`, 'url')}
      <p class="muted">Этапы программы (DECODE, ANALYZE…) — во вкладке JSON: programs → items → stages.</p></details>`; };
    const tCard = (it, i) => { const path = 'corporate.tiers'; return `<details class="card-edit"><summary><span>${esc(it.num)} ${esc(it.name.ru)} <span class="muted" style="font:14px var(--sans)">· ${it.price == null ? 'по запросу' : (it.priceFrom ? 'от ' : '') + esc(it.price) + ' €'}${it.featured ? ' · ★' : ''}</span></span></summary>
      <div class="grid g4">${field('ID', `${path}.${i}.id`)}${field('Цена, € (пусто — по запросу)', `${path}.${i}.price`, 'number')}<label class="f"><span>«от» перед ценой</span><input type="checkbox" data-path="${path}.${i}.priceFrom"></label><label class="f"><span>Выделить</span><input type="checkbox" data-path="${path}.${i}.featured"></label></div>
      ${bi('Пояснение к цене', `${path}.${i}.priceUnit`)}${bi('Название', `${path}.${i}.name`)}${bi('Подзаголовок', `${path}.${i}.sub`)}${bi('Коротко (карточка)', `${path}.${i}.short`, 'textarea')}${bi('Вопрос-заголовок', `${path}.${i}.hook`)}
      ${it.intro.map((p, j) => bi('Описание · абзац ' + (j + 1), `${path}.${i}.intro.${j}`, 'textarea')).join('')}
      ${bi('Заголовок формата', `${path}.${i}.signatureTitle`)}${lines('Что получает компания', `${path}.${i}.gets`)}${bi('Бизнес-ценность', `${path}.${i}.value`, 'textarea')}
      <p class="muted">Шаги формата и параметры оценки — во вкладке JSON: corporate → tiers → steps / params.</p></details>`; };
    view.innerHTML = `
      <div class="panel" style="margin-bottom:16px"><h3>Индивидуальные программы</h3>${bi('Заголовок страницы', 'individualPage.title')}${bi('Подзаголовок', 'individualPage.subtitle', 'textarea')}</div>
      ${C.programs.items.map(pCard).join('')}
      <div class="panel" style="margin-bottom:28px"><h3>С чего начать?</h3>${C.programs.start.items.map((x, i) => bi('Подсказка ' + (i + 1) + ' (' + esc(x.product) + ')', `programs.start.items.${i}.text`)).join('')}</div>
      <div class="panel" style="margin-bottom:16px"><h3>Корпоративные решения</h3>${bi('Заголовок страницы', 'corporatePage.title', 'textarea')}${bi('Подзаголовок', 'corporatePage.subtitle', 'textarea')}${bi('Пояснение к ценам', 'corporatePage.priceNote', 'textarea')}</div>
      ${C.corporate.tiers.map(tCard).join('')}
      <div class="panel"><h3>Дополнительные форматы <button class="b sm gold" id="addX">+ Формат</button></h3>
        ${C.corporate.extras.map((x, i) => `<div class="grid g4" style="align-items:end">${field('Название RU', `corporate.extras.${i}.name.ru`)}${field('Название EN', `corporate.extras.${i}.name.en`)}${field('Цена «от», € (пусто — по запросу)', `corporate.extras.${i}.price`, 'number')}<div class="row">${field('Подпись RU', `corporate.extras.${i}.unit.ru`)}<button class="b sm danger" data-xdel="${i}">✕</button></div></div>`).join('')}
      </div>`;
    bind();
    $('#addX').onclick = () => { C.corporate.extras.push({ name: { ru: '', en: '' }, price: null, unit: { ru: 'по запросу', en: 'on request' } }); markDirty(); render(); };
    $$('[data-xdel]').forEach(b => b.onclick = () => { C.corporate.extras.splice(+b.dataset.xdel, 1); markDirty(); render(); });
  };

  // ----- texts & SEO -----
  VIEWS.texts = () => {
    const P = (title, body) => `<div class="panel" style="margin-bottom:16px"><h3>${title}</h3>${body}</div>`;
    const imgField = (label, path) => `<label class="f"><span>${label}</span><div class="row"><button class="b sm" data-upload="${path}">Загрузить</button><input data-path="${path}" placeholder="/uploads/…" style="flex:1"></div></label>`;
    view.innerHTML =
      P('SEO', `${field('Title RU', 'seo.ru.title')}${field('Description RU', 'seo.ru.description', 'textarea')}${field('Keywords RU', 'seo.ru.keywords')}${field('Title EN', 'seo.en.title')}${field('Description EN', 'seo.en.description', 'textarea')}${field('Keywords EN', 'seo.en.keywords')}`) +
      P('Бренд и контакты', `<div class="grid g3">${field('Имя (латиницей)', 'site.name')}${field('Имя (кириллицей)', 'site.nameRu')}${field('Направление', 'site.direction')}${field('Слоган', 'site.tagline')}${field('Адрес сайта', 'site.url', 'url')}${field('E-mail', 'site.email', 'email')}${field('Телефон', 'site.phone')}</div>${bi('Город', 'site.city')}<h4>Соцсети — пустые не показываются</h4><div class="grid g3">${C.socials.map((s, i) => field(s.label, `socials.${i}.url`, 'url')).join('')}</div>`) +
      P('Фотографии для блоков (язык тела, взаимодействие, выступления, деловая среда)', `<p class="muted" style="margin-bottom:12px">Пока поле пустое, на сайте показывается графическая заглушка.</p>${imgField('Профессиональное взаимодействие (страница «Индивидуально»)', 'photos.interaction')}${imgField('Выступления (Медиа, главная)', 'photos.speaking')}${imgField('Деловая среда (Для компаний, главная)', 'photos.business')}`) +
      P('Главная · первый экран', `${bi('Надзаголовок', 'hero.eyebrow')}${bi('Заголовок (*звёздочки* — курсив)', 'hero.title')}${bi('Позиционирование эксперта', 'hero.role', 'textarea')}${bi('Текст', 'hero.subtitle', 'textarea')}${bi('Кнопка 1', 'hero.cta1')}${bi('Кнопка 2', 'hero.cta2')}`) +
      P('Главная · коротко об эксперте', `${bi('Заголовок', 'intro.title')}${bi('Текст', 'intro.text', 'textarea')}${bi('Цитата', 'intro.quote')}${C.intro.facts.map((f, i) => `<div class="grid g3">${field('Цифра', `intro.facts.${i}.value`)}${field('Подпись RU', `intro.facts.${i}.label.ru`)}${field('Подпись EN', `intro.facts.${i}.label.en`)}</div>`).join('')}`) +
      P('Главная · проблема', `${bi('Заголовок', 'problem.title', 'textarea')}${bi('Текст', 'problem.text', 'textarea')}${lines('Пункты', 'problem.points')}${bi('Вывод', 'problem.punchline')}`) +
      P('Система BODY · MEANING · STRATEGY', `${bi('Описание', 'system.subtitle', 'textarea')}${bi('Девиз', 'system.motto')}${C.system.pillars.map((p, i) => bi(p.key + ' — название', `system.pillars.${i}.title`) + bi(p.key + ' — текст', `system.pillars.${i}.text`, 'textarea')).join('')}`) +
      P('Поведение → Восприятие → Решения → Результат', `${bi('Заголовок', 'business.title')}${C.business.chain.map((s, i) => bi('Шаг ' + (i + 1), `business.chain.${i}.key`) + bi('Пояснение', `business.chain.${i}.text`)).join('')}${bi('Профессиональный капитал — заголовок', 'business.capitalTitle')}${bi('Профессиональный капитал — текст', 'business.capitalText', 'textarea')}${lines('Тезис-цитата', 'business.theses')}`) +
      P('Два направления', `${bi('Индивидуально — текст', 'directions.individual.text', 'textarea')}${bi('Для компаний — текст', 'directions.business.text', 'textarea')}`) +
      P('Страница «Для компаний»', `${lines('Проблема (абзацы)', 'corporatePage.problem')}${lines('С чем работаем', 'corporatePage.work')}${bi('Этика', 'corporatePage.ethics', 'textarea')}${bi('Behavioral ROI — текст', 'corporatePage.roiText', 'textarea')}${lines('Поведенческие показатели', 'corporatePage.roi')}${bi('Примечание ROI', 'corporatePage.roiNote', 'textarea')}${lines('Для кого', 'corporatePage.audience')}${bi('Призыв', 'corporatePage.ctaText', 'textarea')}`) +
      P('Страница «Индивидуально»', `${lines('Для кого', 'individualPage.audience')}${lines('Что изменится', 'individualPage.results')}`) +
      P('Методология', `${bi('Описание', 'methodology.subtitle', 'textarea')}${C.methodology.tools.map((x, i) => field('Инструмент ' + (i + 1), `methodology.tools.${i}.key`) + bi('Описание', `methodology.tools.${i}.text`)).join('')}${lines('Принципы', 'methodology.principles')}`) +
      P('Обо мне', `${bi('Роль', 'about.role', 'textarea')}${bi('Лид', 'about.lead')}${C.about.paragraphs.map((p, i) => bi('Абзац ' + (i + 1), `about.paragraphs.${i}`, 'textarea')).join('')}${C.about.approach.map((p, i) => bi('Подход · абзац ' + (i + 1), `about.approach.${i}`, 'textarea')).join('')}${bi('Опыт', 'about.experienceText', 'textarea')}${bi('Подпись к компаниям', 'about.companiesLabel')}<label class="f"><span>Компании-работодатели (через запятую)</span><input id="companies" value="${esc((C.about.companies || []).join(', '))}"></label>${bi('Цитата', 'about.quote')}`) +
      P('Выступления', `${bi('Текст для организаторов', 'media.speaker.text', 'textarea')}${lines('Темы выступлений', 'media.speaker.topics')}${lines('Материалы для организаторов', 'media.speaker.kit')}`) +
      P('Контакты', `${bi('Заголовок', 'contact.title')}${bi('Текст', 'contact.text', 'textarea')}`);
    bind();
    $('#companies').oninput = e => { C.about.companies = e.target.value.split(',').map(x => x.trim()).filter(Boolean); markDirty(); };
  };

  // ----- cases -----
  VIEWS.cases = () => {
    C.cases.items = C.cases.items || [];
    const F = [['context', 'Контекст'], ['request', 'Запрос'], ['initial', 'Исходная ситуация'], ['diagnostics', 'Диагностика'], ['work', 'Проведённая работа'], ['changes', 'Наблюдаемые изменения'], ['feedback', 'Обратная связь клиента']];
    view.innerHTML = `<div class="panel" style="margin-bottom:16px"><p class="muted">Публикуйте только реальные кейсы с согласия клиента, без конфиденциальных данных и выдуманных цифр. Пока кейсов нет, на сайте показывается пояснение «Раздел готовится».</p>
      <div class="row" style="margin-top:12px"><button class="b gold" id="addCase">+ Добавить кейс</button></div></div>
      ${C.cases.items.map((cs, i) => `<details class="card-edit" open><summary><span>${esc((cs.title || {}).ru || 'Новый кейс')}</span><button class="b sm danger" data-cdel="${i}">Удалить</button></summary>
        <label class="f"><span>Тип</span><select data-path="cases.items.${i}.type"><option value="individual">Индивидуальный</option><option value="corporate">Корпоративный</option></select></label>
        ${bi('Заголовок', `cases.items.${i}.title`)}${F.map(([k, l]) => bi(l, `cases.items.${i}.${k}`, 'textarea')).join('')}</details>`).join('')}`;
    bind();
    $('#addCase').onclick = () => { const blank = { type: 'individual', title: { ru: '', en: '' } }; F.forEach(([k]) => blank[k] = { ru: '', en: '' }); C.cases.items.unshift(blank); markDirty(); render(); };
    $$('[data-cdel]').forEach(b => b.onclick = e => { e.preventDefault(); if (confirm('Удалить кейс?')) { C.cases.items.splice(+b.dataset.cdel, 1); markDirty(); render(); } });
  };

  // ----- FAQ & testimonials -----
  VIEWS.faq = () => {
    view.innerHTML = `<div class="panel"><h3>FAQ <button class="b sm gold" id="addQ">+ Вопрос</button></h3><p class="muted" style="margin-bottom:12px">Вопросы попадают в разметку FAQPage для поисковиков.</p>
      ${C.faq.map((f, i) => `<div class="card-edit">${bi('Вопрос', `faq.${i}.q`)}${bi('Ответ', `faq.${i}.a`, 'textarea')}<button class="b sm danger" data-qdel="${i}">Удалить</button></div>`).join('')}</div>`;
    bind();
    $('#addQ').onclick = () => { C.faq.push({ q: { ru: '', en: '' }, a: { ru: '', en: '' } }); markDirty(); render(); };
    $$('[data-qdel]').forEach(b => b.onclick = () => { C.faq.splice(+b.dataset.qdel, 1); markDirty(); render(); });
  };

  // ----- bot -----
  VIEWS.bot = () => {
    view.innerHTML = `<div class="grid g2"><div class="panel"><h3>Настройки</h3>
      <p class="row" style="margin-bottom:14px"><span class="chip ${status.ai ? 'ok' : 'no'}">${status.ai ? '● ' + esc(status.ai) : '○ ИИ не подключён: работает сценарный режим. Добавьте ANTHROPIC_API_KEY или OPENAI_API_KEY в .env'}</span></p>
      ${bi('Имя помощника', 'bot.name')}${bi('Пояснение (показывается в шапке чата)', 'bot.note', 'textarea')}${bi('Приветствие', 'bot.greeting', 'textarea')}${lines('Быстрые кнопки', 'bot.quick')}
      <p class="muted">BIS Assistant помогает выбрать программу и передать запрос. Цены и программы берёт только из контента сайта. Не проводит диагностику, не раскрывает методологию, не даёт гарантий и не выдаёт себя за Татьяну. Запросы приходят в Telegram-группу с диалогом и резюме.</p></div>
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
