(function () {
  'use strict';
  const C = window.__TK || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const F = C.ui.form;

  // Header + menu
  const hdr = $('.hdr');
  const onScroll = () => hdr.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const burger = $('.burger');
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', open);
  });
  $$('.nav a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  } else $$('.reveal').forEach(el => el.classList.add('in'));

  // Media filters
  $$('.filters button').forEach(b => b.addEventListener('click', () => {
    $$('.filters button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.filter;
    $$('.m-card').forEach(c => c.classList.toggle('hide', f !== 'all' && c.dataset.type !== f));
  }));

  // Utm / source tracking for leads
  const params = new URLSearchParams(location.search);
  const utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(k => { if (params.get(k)) utm[k] = params.get(k); });
  try { if (Object.keys(utm).length) sessionStorage.setItem('tk_utm', JSON.stringify(utm)); } catch (e) {}
  const getUtm = () => { try { return JSON.parse(sessionStorage.getItem('tk_utm') || '{}'); } catch (e) { return utm; } };

  // Order modal
  const modal = $('#order');
  const products = C.products || [];
  function openOrder(id) {
    if (id === 'consult') { openChat(); return; }
    const p = products.find(x => x.id === id) || { id, name: id === 'corporate' ? ($('#corporate h2') || {}).textContent : id, price: '', group: 'b2b' };
    $('#order-t').textContent = p.name;
    $('.order-price', modal).textContent = p.price || '';
    const form = $('form', modal);
    form.product.value = p.id;
    form.dataset.payLink = p.payLink || '';
    form.classList.toggle('is-b2b', p.group === 'b2b');
    $('.form-msg', form).textContent = ''; $('.form-msg', form).className = 'form-msg full';
    modal.hidden = false; document.body.style.overflow = 'hidden';
    setTimeout(() => form.name.focus(), 50);
    track('order_open', { product: p.id });
  }
  function closeOrder() { modal.hidden = true; document.body.style.overflow = ''; }
  $$('[data-order]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); openOrder(b.dataset.order); }));
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeOrder));
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeOrder(); closeChat(); } });

  // Forms -> /api/lead
  function track(name, data) {
    try { if (window.gtag) gtag('event', name, data || {}); if (window.ym && window.__YM) ym(window.__YM, 'reachGoal', name); } catch (e) {}
  }
  async function postJSON(url, body) {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }
  $$('[data-lead-form]').forEach(form => form.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = $('.form-msg', form);
    let ok = true;
    ['name', 'contact'].forEach(n => { const el = form[n]; const bad = !el.value.trim(); el.classList.toggle('invalid', bad); if (bad) ok = false; });
    if (!form.consent.checked) ok = false;
    if (!ok) return;
    const data = Object.fromEntries(new FormData(form).entries());
    data.type = form.dataset.leadForm;
    data.lang = C.lang; data.page = location.href; data.utm = getUtm();
    const btn = $('button[type=submit]', form); const label = btn.innerHTML;
    btn.disabled = true; btn.textContent = F.sending;
    try {
      if (C.demo) await new Promise(r => setTimeout(r, 700));
      else await postJSON(C.api + '/lead', data);
      msg.textContent = F.ok; msg.className = 'form-msg full ok';
      track('lead', { type: data.type, product: data.product });
      const pay = form.dataset.payLink;
      if (pay) { const a = document.createElement('a'); a.href = pay; a.target = '_blank'; a.rel = 'noopener'; a.className = 'btn full'; a.textContent = F.pay; msg.after(a); }
      form.reset(); form.consent.checked = true;
    } catch (err) {
      msg.innerHTML = ''; msg.textContent = F.err + ' '; msg.className = 'form-msg full err';
      if (C.tg) { const a = document.createElement('a'); a.href = C.tg; a.target = '_blank'; a.textContent = 'Telegram →'; msg.append(a); }
    } finally { btn.disabled = false; btn.innerHTML = label; }
  }));

  // Privacy note toggle
  $$('[data-privacy]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const p = $('.privacy-txt'); p.hidden = !p.hidden; }));

  // ---- AI consultant ----
  const chat = $('#chat'), log = $('.chat-log', chat), quick = $('.chat-quick', chat), cform = $('.chat-f', chat);
  let sessionId; try { sessionId = sessionStorage.getItem('tk_sid'); } catch (e) {}
  if (!sessionId) { sessionId = Math.random().toString(36).slice(2) + Date.now().toString(36); try { sessionStorage.setItem('tk_sid', sessionId); } catch (e) {} }
  let localState = null, started = false, busy = false, useLocal = !!C.demo;

  function add(text, who) {
    const d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = text; log.append(d);
    log.scrollTop = log.scrollHeight; return d;
  }
  function setQuick(list) {
    quick.innerHTML = '';
    (list || []).forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => send(q); quick.append(b); });
  }
  function openChat() {
    chat.hidden = false; document.body.classList.add('chat-open');
    if (!started) { started = true; add(C.bot.greeting, 'bot'); setQuick(C.bot.quick); track('chat_open'); }
    setTimeout(() => cform.m.focus(), 60);
  }
  function closeChat() { chat.hidden = true; document.body.classList.remove('chat-open'); }
  $$('[data-chat-open]').forEach(b => b.addEventListener('click', openChat));
  $('[data-chat-close]').addEventListener('click', closeChat);

  async function send(text) {
    text = String(text || '').trim(); if (!text || busy) return;
    busy = true; add(text, 'me'); setQuick([]); cform.m.value = '';
    const typing = add('', 'bot typing'); typing.innerHTML = '<i></i><i></i><i></i>';
    let out;
    try {
      if (useLocal) throw new Error('local');
      out = await postJSON(C.api + '/chat', { sessionId, message: text, lang: C.lang, page: location.pathname, utm: getUtm() });
    } catch (e) {
      useLocal = true;
      await new Promise(r => setTimeout(r, 600 + Math.random() * 500));
      out = window.TKBot.handle(C.lang, text, localState);
      localState = out.state;
      if (out.lead && !C.demo) postJSON(C.api + '/lead', Object.assign({ type: 'chat', lang: C.lang, page: location.href, utm: getUtm() }, out.lead)).catch(() => {});
    }
    typing.remove(); add(out.reply, 'bot'); setQuick(out.quick);
    if (out.lead || out.booked) track('lead', { type: 'chat' });
    busy = false;
  }
  cform.addEventListener('submit', e => { e.preventDefault(); send(cform.m.value); });

  // Proactive nudge after 25s on page (once per session)
  try {
    if (!sessionStorage.getItem('tk_nudge')) setTimeout(() => {
      if (!started && chat.hidden) { $('.chat-fab').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 700, iterations: 2 }); sessionStorage.setItem('tk_nudge', '1'); }
    }, 25000);
  } catch (e) {}
})();
