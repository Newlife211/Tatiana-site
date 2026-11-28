'use strict';
// Multi-page server-side renderer (v3). Every page is fully indexable HTML.
// Routes (per language): '', individual, individual/<id>, business, business/<id>,
// methodology, about, cases, media, contact, privacy.

const UI = {
  ru: {
    nav: { individual: 'Индивидуально', business: 'Для компаний', methodology: 'Методология', about: 'Обо мне', cases: 'Кейсы', media: 'Медиа', contact: 'Контакты' },
    discuss: 'Обсудить задачу', more: 'Подробнее', order: 'Записаться', from: 'от', home: 'Главная',
    requestProposal: 'Запросить корпоративное предложение', onRequest: 'по запросу',
    recommended: 'Рекомендуемая точка входа', flagship: 'Флагманская программа',
    format: 'Формат', duration: 'Длительность', price: 'Стоимость', situations: 'С какими ситуациями работаем',
    stages: 'Этапы программы', includes: 'Что входит', outcomes: 'Что вы получите', result: 'Результат',
    gets: 'Что получает компания', getsExec: 'Что получает руководитель', value: 'Бизнес-ценность', params: 'Что мы оцениваем', otherPrograms: 'Другие программы',
    otherSolutions: 'Другие решения', extras: 'Дополнительные форматы', aboutLink: 'Подробнее обо мне',
    allMedia: 'Все материалы', mediaTypes: { event: 'Событие', talk: 'Выступление', live: 'Эфир', interview: 'Интервью', article: 'Статья' },
    watch: 'Смотреть', open: 'Открыть', privacy: 'Политика конфиденциальности', rights: 'Все права защищены.',
    updated: 'Обновлено', caseFields: { context: 'Контекст', request: 'Запрос', initial: 'Исходная ситуация', diagnostics: 'Диагностика', work: 'Проведённая работа', changes: 'Наблюдаемые изменения', feedback: 'Обратная связь клиента' },
    caseTypes: { individual: 'Индивидуальный кейс', corporate: 'Корпоративный кейс' },
    tabs: { individual: 'Индивидуальная работа', corporate: 'Для компании', speaker: 'Выступление' },
    form: {
      name: 'Имя', contact: 'Телефон, Telegram или e-mail', company: 'Компания', position: 'Должность',
      team: 'Размер команды', teamOpts: ['1–5', '6–15', '16–50', '50+'], service: 'Интересующий формат', undecided: 'Пока не определился(лась)',
      message: 'Опишите задачу', event: 'Мероприятие, дата и формат', audience: 'Аудитория и число участников',
      consentA: 'Я согласен(на) на обработку персональных данных в соответствии с ', consentB: 'политикой конфиденциальности',
      submit: 'Отправить', submitCorp: 'Запросить предложение', submitSpeaker: 'Отправить приглашение',
      sending: 'Отправляем…', ok: 'Спасибо! Запрос отправлен — Татьяна свяжется с вами.',
      err: 'Не удалось отправить. Напишите, пожалуйста, в Telegram.', consentErr: 'Отметьте согласие на обработку данных.',
      demo: 'Это превью сайта: отправка форм здесь не подключена, запрос не отправлен.', pay: 'Оплатить онлайн',
      format: 'Формат', online: 'Онлайн', offline: 'Офлайн'
    },
    orderTitle: 'Запрос на программу',
    chatOpen: 'BIS Assistant', chatPlaceholder: 'Напишите сообщение…', chatSend: 'Отправить',
    photoSoon: 'Фото будет добавлено'
  },
  en: {
    nav: { individual: 'Individual', business: 'For companies', methodology: 'Methodology', about: 'About', cases: 'Cases', media: 'Media', contact: 'Contact' },
    discuss: 'Discuss your task', more: 'Details', order: 'Book', from: 'from', home: 'Home',
    requestProposal: 'Request a corporate proposal', onRequest: 'on request',
    recommended: 'Recommended entry point', flagship: 'Flagship program',
    format: 'Format', duration: 'Duration', price: 'Investment', situations: 'Situations we work with',
    stages: 'Program stages', includes: "What's included", outcomes: 'What you get', result: 'Result',
    gets: 'What the company gets', getsExec: 'What the executive gets', value: 'Business value', params: 'What we assess', otherPrograms: 'Other programs',
    otherSolutions: 'Other solutions', extras: 'Additional formats', aboutLink: 'More about me',
    allMedia: 'All materials', mediaTypes: { event: 'Event', talk: 'Talk', live: 'Live', interview: 'Interview', article: 'Article' },
    watch: 'Watch', open: 'Open', privacy: 'Privacy policy', rights: 'All rights reserved.',
    updated: 'Updated', caseFields: { context: 'Context', request: 'Request', initial: 'Starting point', diagnostics: 'Diagnostics', work: 'Work done', changes: 'Observed changes', feedback: 'Client feedback' },
    caseTypes: { individual: 'Individual case', corporate: 'Corporate case' },
    tabs: { individual: 'Individual work', corporate: 'For a company', speaker: 'Speaking' },
    form: {
      name: 'Name', contact: 'Phone, Telegram or e-mail', company: 'Company', position: 'Position',
      team: 'Team size', teamOpts: ['1–5', '6–15', '16–50', '50+'], service: 'Format of interest', undecided: 'Not sure yet',
      message: 'Describe your task', event: 'Event, date and format', audience: 'Audience and number of attendees',
      consentA: 'I agree to the processing of my personal data under the ', consentB: 'privacy policy',
      submit: 'Send', submitCorp: 'Request a proposal', submitSpeaker: 'Send invitation',
      sending: 'Sending…', ok: 'Thank you! Your request has been sent — Tatiana will contact you.',
      err: 'Could not send. Please message on Telegram.', consentErr: 'Please tick the consent box.',
      demo: 'This is a site preview: form sending is not connected here, the request was not sent.', pay: 'Pay online',
      format: 'Format', online: 'Online', offline: 'In person'
    },
    orderTitle: 'Program request',
    chatOpen: 'BIS Assistant', chatPlaceholder: 'Type a message…', chatSend: 'Send',
    photoSoon: 'Photo coming soon'
  }
};

const ICONS = {
  telegram: '<path d="M21.5 4.2 2.9 11.4c-1.3.5-1.3 1.2-.2 1.6l4.8 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.5l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5ZM8.6 14.2l9.6-6.1c.5-.3.9-.1.5.2l-8 7.3-.3 3.3-1.8-4.7Z"/>',
  instagram: '<path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21 8.1c-.1-1.5-.4-2.8-1.5-3.9S17.1 2.8 15.6 2.7C14.1 2.6 9.9 2.6 8.4 2.7 6.9 2.8 5.6 3.1 4.5 4.2S3 6.6 2.9 8.1c-.1 1.5-.1 5.7 0 7.2.1 1.5.4 2.8 1.5 3.9s2.4 1.4 3.9 1.5c1.5.1 5.7.1 7.2 0 1.5-.1 2.8-.4 3.9-1.5s1.4-2.4 1.5-3.9c.1-1.5.1-5.7.1-7.2Z"/>',
  linkedin: '<path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.5H3V9.75Zm6.5 0h3.8v1.6h.06c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13v5.83h-4v-5.17c0-1.23-.02-2.82-1.72-2.82-1.72 0-1.98 1.34-1.98 2.73v5.26h-4V9.75Z"/>',
  facebook: '<path d="M14 8.5V6.6c0-.9.2-1.4 1.6-1.4H17V2.2C16.7 2.1 15.7 2 14.5 2 12 2 10.3 3.5 10.3 6.3v2.2H7.5v3.3h2.8V22H14V11.8h2.8l.4-3.3H14Z"/>',
  youtube: '<path d="M22 8.2s-.2-1.5-.8-2.1c-.8-.8-1.7-.8-2.1-.9C16.2 5 12 5 12 5s-4.2 0-7.1.2c-.4.1-1.3.1-2.1.9-.6.6-.8 2.1-.8 2.1S1.8 9.9 1.8 11.7v1.6c0 1.7.2 3.5.2 3.5s.2 1.5.8 2.1c.8.8 1.8.8 2.3.9 1.6.2 6.9.2 6.9.2s4.2 0 7.1-.2c.4-.1 1.3-.1 2.1-.9.6-.6.8-2.1.8-2.1s.2-1.8.2-3.5v-1.6c0-1.8-.2-3.5-.2-3.5ZM9.9 15.1V9l5.5 3.1-5.5 3Z"/>',
  vk: '<path d="M13 18.5c-6.2 0-9.8-4.3-10-11.4h3.1c.1 5.2 2.4 7.4 4.2 7.9V7.1h2.9v4.5c1.8-.2 3.7-2.2 4.3-4.5h2.9c-.5 2.8-2.5 4.8-4 5.6 1.5.7 3.8 2.5 4.7 5.8h-3.2c-.7-2.2-2.4-3.9-4.7-4.1v4.1H13Z"/>'
};

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function listPages(c) {
  return ['', 'individual', ...c.programs.items.map(p => 'individual/' + p.id), 'business', ...c.corporate.tiers.map(p => 'business/' + p.id),
    'methodology', 'about', 'cases', 'media', 'contact', 'privacy'];
}

function makeCtx(c, lang, path, opts) {
  const L = UI[lang] ? lang : 'ru';
  const u = UI[L];
  const depth = 1 + (path ? path.split('/').length : 0);
  const rel = '../'.repeat(depth);
  const isStatic = !!opts.static;
  const link = (p = '', lng = L) => isStatic ? `${rel}${lng}/${p ? p + '/' : ''}index.html` : `/${lng}/${p ? p + '/' : ''}`;
  const asset = p => !p ? '' : /^https?:|^data:/.test(p) ? p : (isStatic ? rel : '/') + String(p).replace(/^\//, '');
  const t = v => (v && typeof v === 'object' && !Array.isArray(v)) ? (v[L] != null ? v[L] : v.ru || '') : (v == null ? '' : v);
  const T = v => esc(t(v));
  const cur = c.site.currencySymbol || '€';
  const num = n => Number(n).toLocaleString(L === 'ru' ? 'ru-RU' : 'en-US');
  const money = (n, from) => n == null ? u.onRequest : `${from ? u.from + ' ' : ''}${L === 'ru' ? num(n) + ' ' + cur : cur + num(n)}`;
  const picture = (src, alt, cls = '', eager = false) => {
    const local = !/^https?:/.test(src) && /\.(webp|jpe?g)$/i.test(src) && /^\/?img\//.test(src);
    const s = asset(src);
    if (!local) return `<picture class="${cls}"><img src="${esc(s)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
    const webp = s.replace(/\.(jpe?g)$/i, '.webp');
    const jpg = s.replace(/\.webp$/i, '.jpg');
    return `<picture class="${cls}"><source srcset="${esc(webp)}" type="image/webp"><img src="${esc(jpg)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
  };
  return { c, L, u, t, T, esc, link, asset, money, picture, path, opts, siteUrl: (c.site.url || '').replace(/\/$/, '') };
}

// ---------- shared components ----------
function photoSlot(x, key, caption) {
  const src = (x.c.photos || {})[key];
  if (src) return `<figure class="slot has reveal">${x.picture(src, caption)}</figure>`;
  return `<figure class="slot reveal" aria-hidden="true"><svg viewBox="0 0 400 300"><path d="M30 250 C 110 170, 90 110, 190 90 S 330 40, 380 20"/><path d="M10 190 C 80 160, 150 190, 220 130 S 320 80, 390 90"/><circle cx="190" cy="90" r="3"/><circle cx="220" cy="130" r="3"/></svg><figcaption>${esc(caption)}</figcaption></figure>`;
}

function programCard(x, p) {
  const { u, T, link, money } = x;
  return `<article class="pcard reveal ${p.flagship ? 'flagship' : ''} ${p.recommended ? 'recommended' : ''}">
    ${p.flagship ? `<span class="badge">${u.flagship}</span>` : p.recommended ? `<span class="badge soft">${u.recommended}</span>` : ''}
    <span class="tag">${T(p.tag)}</span>
    <h3>${T(p.name)}</h3><p class="sub">${T(p.sub)}</p>
    <p class="short">${T(p.short)}</p>
    <dl class="pmeta"><div><dt>${u.format}</dt><dd>${T(p.duration)}</dd></div><div><dt>${u.price}</dt><dd class="price">${money(p.price, p.priceFrom)}</dd></div></dl>
    <div class="pcard-act"><a class="btn btn-sm ${p.flagship ? '' : 'btn-ghost'}" href="${link('individual/' + p.id)}">${u.more}<span class="arr">→</span></a></div>
  </article>`;
}

function tierCard(x, p) {
  const { u, T, link, money } = x;
  return `<article class="tcard reveal ${p.featured ? 'featured' : ''}">
    <span class="tnum">${x.esc(p.num || '')}</span>
    <h3>${T(p.name)}</h3><p class="sub">${T(p.sub)}</p>
    <p class="short">${T(p.short)}</p>
    <div class="tprice"><b>${money(p.price, p.priceFrom)}</b><small>${T(p.priceUnit)}</small></div>
    <a class="btn btn-sm ${p.featured ? 'btn-dark' : 'btn-dark-ghost'}" href="${link('business/' + p.id)}">${u.more}<span class="arr">→</span></a>
  </article>`;
}

function consent(x) {
  const { u, link } = x;
  return `<label class="chk full"><input type="checkbox" name="consent" required><span>${u.form.consentA}<a href="${link('privacy')}" target="_blank">${u.form.consentB}</a></span></label>`;
}

function forms(x, active = 'individual', only) {
  const { c, u, t, esc: e, money } = x;
  const F = u.form;
  const indOpts = c.programs.items.map(p => `<option value="${e(p.id)}">${e(t(p.name))} — ${e(money(p.price, p.priceFrom))}</option>`).join('');
  const corpOpts = c.corporate.tiers.map(p => `<option value="${e(p.id)}">${e(t(p.name))}</option>`).join('') + c.corporate.extras.map((p, i) => `<option value="extra-${i}">${e(t(p.name))}</option>`).join('');
  const kinds = only || ['individual', 'corporate'];
  const tabs = kinds.length > 1 ? `<div class="ftabs" role="tablist">${kinds.map(k => `<button type="button" role="tab" data-ftab="${k}" class="${k === active ? 'on' : ''}">${u.tabs[k]}</button>`).join('')}</div>` : '';
  const f = {
    individual: `<form class="form" data-lead-form="individual" data-pane="individual" ${active === 'individual' ? '' : 'hidden'} novalidate>
      <label><span>${F.name}</span><input name="name" required autocomplete="name" maxlength="100"></label>
      <label><span>${F.contact}</span><input name="contact" required maxlength="120"></label>
      <label class="full"><span>${F.service}</span><select name="product"><option value="undecided">${F.undecided}</option>${indOpts}</select></label>
      <label class="full"><span>${F.message}</span><textarea name="message" rows="4" maxlength="2000"></textarea></label>
      <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      ${consent(x)}
      <button class="btn full" type="submit">${F.submit}<span class="arr">→</span></button>
      <p class="form-msg full" role="status"></p></form>`,
    corporate: `<form class="form" data-lead-form="corporate" data-pane="corporate" ${active === 'corporate' ? '' : 'hidden'} novalidate>
      <label><span>${F.name}</span><input name="name" required autocomplete="name" maxlength="100"></label>
      <label><span>${F.position}</span><input name="position" maxlength="120"></label>
      <label><span>${F.company}</span><input name="company" required autocomplete="organization" maxlength="120"></label>
      <label><span>${F.contact}</span><input name="contact" required maxlength="120"></label>
      <label><span>${F.team}</span><select name="team">${F.teamOpts.map(o => `<option>${o}</option>`).join('')}</select></label>
      <label><span>${F.service}</span><select name="product"><option value="undecided">${F.undecided}</option>${corpOpts}</select></label>
      <label class="full"><span>${F.message}</span><textarea name="message" rows="4" maxlength="2000"></textarea></label>
      <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      ${consent(x)}
      <button class="btn full" type="submit">${F.submitCorp}<span class="arr">→</span></button>
      <p class="form-msg full" role="status"></p></form>`,
    speaker: `<form class="form" data-lead-form="speaker" data-pane="speaker" ${active === 'speaker' ? '' : 'hidden'} novalidate>
      <input type="hidden" name="product" value="speaking">
      <label><span>${F.name}</span><input name="name" required autocomplete="name" maxlength="100"></label>
      <label><span>${F.contact}</span><input name="contact" required maxlength="120"></label>
      <label class="full"><span>${F.event}</span><input name="event" maxlength="200"></label>
      <label class="full"><span>${F.audience}</span><input name="audience" maxlength="200"></label>
      <label class="full"><span>${F.message}</span><textarea name="message" rows="3" maxlength="2000"></textarea></label>
      <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      ${consent(x)}
      <button class="btn full" type="submit">${F.submitSpeaker}<span class="arr">→</span></button>
      <p class="form-msg full" role="status"></p></form>`
  };
  return `<div class="forms" data-forms>${tabs}${kinds.map(k => f[k]).join('')}</div>`;
}

function contactBlock(x, active, only, cls = '') {
  const { c, T, u } = x;
  return `<section class="sec contact ${cls}" id="contact-form">
  <div class="wrap grid-2">
    <div>
      <p class="kicker">${u.nav.contact}</p>
      <h2 class="h2 reveal">${T(c.contact.title)}</h2>
      <p class="txt reveal">${T(c.contact.text)}</p>
      <button class="btn btn-ghost btn-sm reveal" data-chat-open>${u.chatOpen}<span class="arr">→</span></button>
    </div>
    <div class="reveal">${forms(x, active, only)}</div>
  </div>
</section>`;
}

function crumbs(x, items) {
  const { u, link, esc: e } = x;
  return `<nav class="crumbs" aria-label="breadcrumbs"><a href="${link('')}">${u.home}</a>${items.map(([href, label]) => href ? `<span>/</span><a href="${href}">${e(label)}</a>` : `<span>/</span><b>${e(label)}</b>`).join('')}</nav>`;
}

function pageHero(x, { crumb, eyebrow, title, text, img, cls = '', extra = '' }) {
  return `<section class="phero ${cls}"><div class="wrap ${img ? 'phero-grid' : ''}">
    <div>${crumb || ''}${eyebrow ? `<p class="eyebrow reveal">${eyebrow}</p>` : ''}<h1 class="h1 reveal">${title}</h1>${text ? `<p class="lead reveal">${text}</p>` : ''}${extra}</div>
    ${img ? `<div class="phero-img reveal">${img}</div>` : ''}
  </div></section>`;
}

function mediaCard(x, m, compact) {
  const { u, t, T, esc: e, picture, c } = x;
  const date = m.date ? new Date(m.date).toLocaleDateString(x.L === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  return `<article class="m-card reveal ${compact ? 'compact' : ''}" data-type="${e(m.type)}">
    <div class="m-img">${m.image ? picture(m.image, t(m.title)) : `<div class="m-ph"><span>${T(c.media.emptyPhoto)}</span></div>`}<span class="m-type">${e(u.mediaTypes[m.type] || m.type)}</span>${m.video ? '<span class="m-play">▶</span>' : ''}</div>
    <div class="m-body">${date ? `<time datetime="${e(m.date)}">${e(date)}</time>` : ''}<h3>${T(m.title)}</h3>${compact ? '' : `<p>${T(m.text)}</p>`}
    ${m.video ? `<a class="lnk" href="${e(m.video)}" target="_blank" rel="noopener">${u.watch} →</a>` : m.url ? `<a class="lnk" href="${e(m.url)}" target="_blank" rel="noopener">${u.open} →</a>` : ''}</div>
  </article>`;
}

function faqBlock(x) {
  const { c, T } = x;
  return `<section class="sec sec-tight faq"><div class="wrap grid-2"><h2 class="h2 reveal">FAQ</h2>
  <div class="faq-list">${c.faq.map(f => `<details class="reveal"><summary>${T(f.q)}</summary><p>${T(f.a)}</p></details>`).join('')}</div></div></section>`;
}

// ---------- pages ----------
const PAGES = {};

PAGES.home = x => {
  const { c, u, t, T, esc: e, link, picture } = x;
  const raw = t(c.hero.title);
  const hl = /\*[^*]+\*/.test(raw) ? e(raw).replace(/\*([^*]+)\*/g, '<em>$1</em>') : e(raw);
  const media = (c.media.items || []).slice(0, 2);
  const seo = c.seo[x.L] || c.seo.ru;
  return {
    title: seo.title, description: seo.description,
    body: `
<section class="hero">
  <div class="hero-txt">
    <p class="eyebrow reveal">${T(c.hero.eyebrow)}</p>
    <h1 class="display reveal">${hl}</h1>
    <p class="hero-role reveal">${T(c.hero.role)}</p>
    <p class="lead reveal">${T(c.hero.subtitle)}</p>
    <div class="cta-row reveal">
      <a class="btn" href="${link('individual')}">${T(c.hero.cta1)}<span class="arr">→</span></a>
      <a class="btn btn-ghost" href="${link('business')}">${T(c.hero.cta2)}<span class="arr">→</span></a>
    </div>
    <p class="tagline reveal">${e(c.site.tagline)}</p>
  </div>
  <div class="hero-img reveal">${picture('/img/hero.webp', t(c.about.title), 'hero-pic', true)}</div>
</section>

<section class="sec intro light">
  <div class="wrap intro-grid">
    <div class="intro-img reveal">${picture('/img/executive.webp', t(c.about.title), 'rounded')}</div>
    <div>
      <p class="kicker">${T(c.intro.title)}</p>
      <h2 class="h2 reveal">${T(c.about.title)}</h2>
      <p class="role reveal">${T(c.about.role)}</p>
      <p class="txt reveal">${T(c.intro.text)}</p>
      <div class="facts-row reveal">${c.intro.facts.map(f => `<div><b>${e(f.value)}</b><span>${T(f.label)}</span></div>`).join('')}</div>
      <blockquote class="quote reveal">${T(c.intro.quote)}</blockquote>
      <a class="lnk reveal" href="${link('about')}">${u.aboutLink} →</a>
    </div>
  </div>
</section>

<section class="sec problem">
  <div class="wrap grid-2">
    <div><h2 class="h2 h2-long reveal">${T(c.problem.title)}</h2><p class="txt reveal">${T(c.problem.text)}</p></div>
    <div><ul class="pain">${c.problem.points.map((p, i) => `<li class="reveal"><span>0${i + 1}</span>${T(p)}</li>`).join('')}</ul>
    <p class="punch reveal">${T(c.problem.punchline)}</p></div>
  </div>
</section>

<section class="sec system">
  <div class="wrap">
    <p class="kicker">BODY · MEANING · STRATEGY</p>
    <div class="grid-2 al-end"><h2 class="h2 reveal">${T(c.system.title)}</h2><p class="txt reveal">${T(c.system.subtitle)}</p></div>
    <div class="pillars">${c.system.pillars.map((p, i) => `<article class="pillar reveal"><div class="pillar-k">${e(p.key)}</div><h3>${T(p.title)}</h3><p>${T(p.text)}</p><div class="pillar-n">0${i + 1}</div></article>`).join('')}</div>
    <div class="row-between reveal"><p class="motto">${T(c.system.motto)}</p><a class="lnk" href="${link('methodology')}">${u.nav.methodology} →</a></div>
  </div>
</section>

<section class="sec value light">
  <div class="wrap">
    <h2 class="h2 reveal">${T(c.business.title)}</h2>
    <ol class="flow reveal">${c.business.chain.map((s, i) => `<li><span class="fnum">0${i + 1}</span><b>${T(s.key)}</b><small>${T(s.text)}</small></li>`).join('')}</ol>
    <div class="capital reveal"><div><h3 class="h3">${T(c.business.capitalTitle)}</h3><p>${T(c.business.capitalText)}</p></div>${c.business.theses.map(th => `<blockquote class="thesis">${T(th)}</blockquote>`).join('')}</div>
  </div>
</section>

<section class="sec directions">
  <div class="wrap">
    <h2 class="h2 reveal">${T(c.directions.title)}</h2>
    <div class="dir-grid">
      <a class="dir reveal" href="${link('individual')}">${picture('/img/blazer-chin.webp', t(c.directions.individual.title), 'dir-img')}<div class="dir-body"><span class="tag">01</span><h3>${T(c.directions.individual.title)}</h3><p>${T(c.directions.individual.text)}</p><span class="btn btn-sm">${T(c.directions.individual.cta)}<span class="arr">→</span></span></div></a>
      <a class="dir dir-light reveal" href="${link('business')}">${picture((c.photos || {}).business || '/img/blazer-standing.webp', t(c.directions.business.title), 'dir-img')}<div class="dir-body"><span class="tag">02</span><h3>${T(c.directions.business.title)}</h3><p>${T(c.directions.business.text)}</p><span class="btn btn-sm btn-dark">${T(c.directions.business.cta)}<span class="arr">→</span></span></div></a>
    </div>
  </div>
</section>

<section class="sec proof light">
  <div class="wrap grid-2">
    <div>
      <p class="kicker">${u.nav.media}</p>
      <h2 class="h2 reveal">${T(c.media.speaker.title)}</h2>
      <p class="txt reveal">${T(c.media.speaker.text)}</p>
      <div class="row reveal"><a class="btn btn-sm btn-dark" href="${link('media')}#speaker">${T(c.media.speaker.cta)}<span class="arr">→</span></a><a class="lnk" href="${link('cases')}">${u.nav.cases} →</a></div>
    </div>
    <div class="proof-media">${media.length ? media.map(m => mediaCard(x, m, true)).join('') : photoSlot(x, 'speaking', u.photoSoon)}</div>
  </div>
</section>

<section class="sec cta-band">
  <div class="wrap cta-in">
    <h2 class="h2 reveal">${T(c.contact.title)}</h2>
    <div class="reveal"><p class="txt">${T(c.contact.text)}</p>
    <div class="row"><a class="btn" href="${link('contact')}#individual">${u.tabs.individual}<span class="arr">→</span></a><a class="btn btn-ghost" href="${link('contact')}#corporate">${u.tabs.corporate}<span class="arr">→</span></a></div></div>
  </div>
</section>`,
    ld: [ldPerson(x), ldService(x), ldFaq(x)]
  };
};

PAGES.individual = x => {
  const { c, u, t, T, link } = x;
  const P = c.individualPage;
  return {
    title: `${t(P.title)} — ${c.site.brand} | ${t(c.about.title)}`, description: t(P.subtitle),
    body: `${pageHero(x, { crumb: crumbs(x, [[null, u.nav.individual]]), title: T(P.title), text: T(P.subtitle) })}
<section class="sec sec-tight programs-list"><div class="wrap">
  <div class="pgrid">${c.programs.items.map(p => programCard(x, p)).join('')}</div>
  <div class="start reveal"><h3 class="h3">${T(c.programs.start.title)}</h3><p class="txt">${T(c.programs.start.text)}</p>
    <div class="start-grid">${c.programs.start.items.map(s => `<a href="${link('individual/' + s.product)}" class="start-item"><span>→</span>${T(s.text)}</a>`).join('')}</div></div>
</div></section>
<section class="sec light"><div class="wrap grid-2">
  <div><h2 class="h3 reveal">${T(P.audienceTitle)}</h2><ul class="list-check">${P.audience.map(a => `<li class="reveal">${T(a)}</li>`).join('')}</ul>
  ${photoSlot(x, 'interaction', u.photoSoon)}</div>
  <div><h2 class="h3 reveal">${T(P.resultsTitle)}</h2><ol class="res-list">${P.results.map(r => `<li class="reveal">${T(r)}</li>`).join('')}</ol></div>
</div></section>
${faqBlock(x)}
${contactBlock(x, 'individual', ['individual'])}`,
    ld: [ldService(x, c.programs.items), ldFaq(x)]
  };
};

PAGES.program = (x, id) => {
  const { c, u, t, T, esc: e, link, money } = x;
  const p = c.programs.items.find(i => i.id === id);
  if (!p) return null;
  const others = c.programs.items.filter(i => i.id !== id);
  return {
    title: `${t(p.name)} — ${t(p.sub)} | ${t(c.about.title)}`, description: `${t(p.hook)} ${t(p.short)} ${t(p.duration)}, ${money(p.price, p.priceFrom)}.`,
    body: `
<section class="phero detail ${p.flagship ? 'is-flagship' : ''}"><div class="wrap">
  ${crumbs(x, [[link('individual'), u.nav.individual], [null, t(p.name)]])}
  <div class="detail-head">
    <div><span class="tag">${T(p.tag)}${p.flagship ? ' · ' + u.flagship : p.recommended ? ' · ' + u.recommended : ''}</span><h1 class="h1 reveal">${T(p.name)}</h1><p class="sub-lg reveal">${T(p.sub)}</p><p class="hook reveal">${T(p.hook)}</p></div>
    <aside class="price-box reveal"><dl><div><dt>${u.format}</dt><dd>${T(p.format)}</dd></div><div><dt>${u.duration}</dt><dd>${T(p.duration)}</dd></div><div><dt>${u.price}</dt><dd class="price">${money(p.price, p.priceFrom)}</dd></div></dl>
    <button class="btn full" data-order="${e(p.id)}">${u.order}<span class="arr">→</span></button></aside>
  </div>
</div></section>
<section class="sec sec-tight"><div class="wrap narrow-wrap">${p.intro.map(par => `<p class="txt big-txt reveal">${T(par)}</p>`).join('')}</div></section>
${p.situations.length ? `<section class="sec sec-tight light"><div class="wrap"><h2 class="h3 reveal">${u.situations}</h2><div class="chips">${p.situations.map(s => `<span>${T(s)}</span>`).join('')}</div></div></section>` : ''}
${p.stages.length ? `<section class="sec sec-tight"><div class="wrap"><h2 class="h3 reveal">${u.stages}</h2><ol class="stage-list">${p.stages.map((s, i) => `<li class="reveal"><span class="snum">${i + 1}</span><div><b>${e(s.key)}</b><h3>${T(s.title)}</h3><p>${T(s.text)}</p></div></li>`).join('')}</ol></div></section>` : ''}
<section class="sec sec-tight light"><div class="wrap grid-2">
  <div><h2 class="h3 reveal">${u.includes}</h2><ul class="list-check">${p.includes.map(s => `<li class="reveal">${T(s)}</li>`).join('')}</ul></div>
  <div><h2 class="h3 reveal">${u.outcomes}</h2><ul class="list-check gold">${p.outcomes.map(s => `<li class="reveal">${T(s)}</li>`).join('')}</ul></div>
</div></section>
<section class="sec sec-tight"><div class="wrap result-row">
  <blockquote class="quote reveal">${T(p.result)}</blockquote>
  <div class="reveal"><p class="price-lg">${money(p.price, p.priceFrom)}</p><button class="btn" data-order="${e(p.id)}">${u.order}<span class="arr">→</span></button></div>
</div></section>
<section class="sec sec-tight others"><div class="wrap"><h2 class="h3">${u.otherPrograms}</h2><div class="pgrid three">${others.map(o => programCard(x, o)).join('')}</div></div></section>`,
    ld: [ldService(x, [p])]
  };
};

PAGES.business = x => {
  const { c, u, t, T, esc: e, money } = x;
  const P = c.corporatePage;
  return {
    title: `${t(P.eyebrow)} — ${t(c.about.title)} | ${c.site.brand}`, description: `${t(P.title)}. ${t(P.subtitle)}`,
    body: `${pageHero(x, { crumb: crumbs(x, [[null, u.nav.business]]), eyebrow: T(P.eyebrow), title: T(P.title), text: T(P.subtitle), cls: 'biz-hero', extra: `<p class="tagline">${e(c.site.tagline)}</p><a class="btn reveal" href="#contact-form">${u.requestProposal}<span class="arr">→</span></a>` })}
<section class="sec light corp-solutions"><div class="wrap">
  <div class="tgrid">${c.corporate.tiers.map(p => tierCard(x, p)).join('')}</div>
  <p class="note reveal">${T(P.priceNote)}</p>
  <div class="extras reveal"><h3 class="h3">${u.extras}</h3>${c.corporate.extras.map(xx => `<div class="extra"><span>${T(xx.name)}</span><b>${xx.price != null ? money(xx.price, true) : T(xx.unit)}</b></div>`).join('')}</div>
</div></section>
<section class="sec sec-tight"><div class="wrap grid-2">
  <div>${P.problem.map(par => `<p class="txt big-txt reveal">${T(par)}</p>`).join('')}</div>
  ${photoSlot(x, 'business', u.photoSoon)}
</div></section>
<section class="sec sec-tight light"><div class="wrap grid-2">
  <div><h2 class="h3 reveal">${T(P.workTitle)}</h2><p class="txt reveal">${T(P.workText)}</p><ul class="list-check">${P.work.map(w => `<li class="reveal">${T(w)}</li>`).join('')}</ul></div>
  <div class="ethics reveal"><p>${T(P.ethics)}</p></div>
</div></section>
<section class="sec roi"><div class="wrap grid-2">
  <div><p class="kicker">Behavioral ROI</p><h2 class="h2 reveal">${T(P.roiTitle)}</h2><p class="txt reveal">${T(P.roiText)}</p><p class="note reveal">${T(P.roiNote)}</p></div>
  <ol class="res-list">${P.roi.map(r => `<li class="reveal">${T(r)}</li>`).join('')}</ol>
</div></section>
<section class="sec sec-tight light"><div class="wrap">
  <h2 class="h3 reveal">${T(P.processTitle)}</h2>
  <ol class="steps">${P.process.map((s, i) => `<li class="reveal"><span class="step-n">${i + 1}</span><h3>${T(s.title)}</h3><p>${T(s.text)}</p></li>`).join('')}</ol>
</div></section>
<section class="sec sec-tight"><div class="wrap grid-2">
  <div><h2 class="h3 reveal">${T(P.audienceTitle)}</h2><p class="txt reveal">${T(P.audienceText)}</p></div>
  <ul class="list-check">${P.audience.map(a => `<li class="reveal">${T(a)}</li>`).join('')}</ul>
</div></section>
<section class="sec sec-tight light"><div class="wrap narrow-wrap"><h2 class="h2 reveal">${T(P.ctaTitle)}</h2><p class="txt reveal">${T(P.ctaText)}</p></div></section>
${contactBlock(x, 'corporate', ['corporate'], 'light')}`,
    ld: [ldService(x, c.corporate.tiers)]
  };
};

PAGES.solution = (x, id) => {
  const { c, u, t, T, esc: e, link, money } = x;
  const p = c.corporate.tiers.find(i => i.id === id);
  if (!p) return null;
  const P = c.corporatePage;
  const others = c.corporate.tiers.filter(i => i.id !== id);
  return {
    title: `${t(p.name)} — ${t(p.sub)} | ${t(c.about.title)}`, description: `${t(p.hook)} ${t(p.short)}`,
    body: `
<section class="phero detail biz-hero"><div class="wrap">
  ${crumbs(x, [[link('business'), u.nav.business], [null, t(p.name)]])}
  <div class="detail-head">
    <div><span class="tag">${e(p.num)} · ${T(P.eyebrow)}</span><h1 class="h1 reveal">${T(p.name)}</h1><p class="sub-lg reveal">${T(p.sub)}</p><p class="hook reveal">${T(p.hook)}</p></div>
    <aside class="price-box reveal"><dl><div><dt>${u.price}</dt><dd class="price">${money(p.price, p.priceFrom)}</dd></div><div><dt>${u.format}</dt><dd>${T(p.priceUnit)}</dd></div></dl>
    <button class="btn full" data-order="${e(p.id)}">${u.requestProposal}<span class="arr">→</span></button><p class="note">${T(P.priceNote)}</p></aside>
  </div>
</div></section>
<section class="sec sec-tight light"><div class="wrap narrow-wrap">${p.intro.map(par => `<p class="txt big-txt reveal">${T(par)}</p>`).join('')}</div></section>
<section class="sec sec-tight"><div class="wrap">
  <h2 class="h3 reveal">${T(p.signatureTitle)}</h2>
  <ol class="sig-flow ${p.steps.length === 3 ? 'three' : ''}">${p.steps.map(s => `<li class="reveal"><b>${e(s.key)}</b><h3>${T(s.title)}</h3><p>${T(s.text)}</p></li>`).join('')}</ol>
  ${p.params && p.params.length ? `<div class="ptable reveal"><h3 class="h3">${u.params}</h3><table><tbody>${p.params.map(pr => `<tr><th>${e(pr.key)}</th><td>${T(pr.label)}</td></tr>`).join('')}</tbody></table>${p.paramsNote ? `<p class="note">${T(p.paramsNote)}</p>` : ''}</div>` : ''}
</div></section>
<section class="sec sec-tight light"><div class="wrap grid-2">
  <div><h2 class="h3 reveal">${p.id === 'behavioral-advisory' ? u.getsExec : u.gets}</h2><ul class="list-check gold">${p.gets.map(g => `<li class="reveal">${T(g)}</li>`).join('')}</ul></div>
  <div class="value-box reveal"><span class="kicker">${u.value}</span><p>${T(p.value)}</p></div>
</div></section>
<section class="sec sec-tight"><div class="wrap result-row">
  <div><p class="price-lg">${money(p.price, p.priceFrom)}</p><p class="note">${T(p.priceUnit)}</p></div>
  <button class="btn" data-order="${e(p.id)}">${u.requestProposal}<span class="arr">→</span></button>
</div></section>
<section class="sec sec-tight light others"><div class="wrap"><h2 class="h3">${u.otherSolutions}</h2><div class="tgrid three">${others.map(o => tierCard(x, o)).join('')}</div></div></section>`,
    ld: [ldService(x, [p])]
  };
};

PAGES.methodology = x => {
  const { c, u, t, T, esc: e, link } = x;
  const M = c.methodology;
  return {
    title: `${t(M.title)} — ${c.site.brand} | ${t(c.about.title)}`, description: t(M.subtitle),
    body: `${pageHero(x, { crumb: crumbs(x, [[null, u.nav.methodology]]), title: e(c.site.brand), text: T(M.subtitle) })}
<section class="sec sec-tight system"><div class="wrap">
  <div class="pillars">${c.system.pillars.map((p, i) => `<article class="pillar reveal"><div class="pillar-k">${e(p.key)}</div><h3>${T(p.title)}</h3><p>${T(p.text)}</p><div class="pillar-n">0${i + 1}</div></article>`).join('')}</div>
  <p class="motto reveal">${T(c.system.motto)}</p>
</div></section>
<section class="sec light"><div class="wrap">
  <h2 class="h2 reveal">${T(M.toolsTitle)}</h2>
  <div class="tools">${M.tools.map((tl, i) => `<article class="tool reveal"><span class="num">${String(i + 1).padStart(2, '0')}</span><h3>${e(tl.key)}</h3><p>${T(tl.text)}</p></article>`).join('')}</div>
</div></section>
<section class="sec sec-tight"><div class="wrap">
  <h2 class="h3 reveal">${T(M.paramsTitle)}</h2>
  <div class="param-row reveal">${M.params.map(p => `<div class="param"><b>${e(p.key)}</b><span>${T(p.label)}</span></div>`).join('')}</div>
</div></section>
<section class="sec sec-tight light"><div class="wrap grid-2">
  <h2 class="h3 reveal">${T(M.principlesTitle)}</h2>
  <ol class="res-list">${M.principles.map(p => `<li class="reveal">${T(p)}</li>`).join('')}</ol>
</div></section>
<section class="sec sec-tight"><div class="wrap row"><a class="btn" href="${link('individual')}">${T(c.hero.cta1)}<span class="arr">→</span></a><a class="btn btn-ghost" href="${link('business')}">${T(c.hero.cta2)}<span class="arr">→</span></a></div></section>`
  };
};

PAGES.about = x => {
  const { c, u, t, T, esc: e, link, picture } = x;
  const A = c.about;
  return {
    title: `${t(A.title)} — ${t(A.role)}`, description: `${t(A.lead)} ${t(A.experienceText)}`,
    body: `${pageHero(x, { crumb: crumbs(x, [[null, u.nav.about]]), title: T(A.title), text: T(A.role), img: picture('/img/portrait-shirt.webp', t(A.title), 'rounded') })}
<section class="sec sec-tight light"><div class="wrap narrow-wrap"><p class="lead-quote reveal">${T(A.lead)}</p>${A.paragraphs.map(p => `<p class="txt big-txt reveal">${T(p)}</p>`).join('')}</div></section>
<section class="sec sec-tight"><div class="wrap">
  <h2 class="h3 reveal">${T(A.pillarsTitle)}</h2>
  <div class="three-grid">${A.pillars.map((p, i) => `<article class="mini reveal"><span class="num">0${i + 1}</span><h3>${T(p.title)}</h3><p>${T(p.text)}</p></article>`).join('')}</div>
</div></section>
<section class="sec sec-tight light"><div class="wrap grid-2">
  <div><h2 class="h3 reveal">${T(A.experienceTitle)}</h2><p class="txt reveal">${T(A.experienceText)}</p>
  <div class="companies reveal"><span>${T(A.companiesLabel)}</span><div>${A.companies.map(cc => `<b>${e(cc)}</b>`).join('<i>·</i>')}</div></div></div>
  <div class="about-imgs reveal">${picture('/img/blazer-standing.webp', t(A.title), 'a1')}${picture('/img/media-creator.webp', t(A.title), 'a2')}</div>
</div></section>
<section class="sec sec-tight"><div class="wrap narrow-wrap"><h2 class="h3 reveal">${T(A.approachTitle)}</h2>${A.approach.map(p => `<p class="txt reveal">${T(p)}</p>`).join('')}
<blockquote class="quote reveal">${T(A.quote)}</blockquote><div class="signature reveal">${e(c.site.name)}</div></div></section>
<section class="sec sec-tight light"><div class="wrap row"><a class="btn btn-dark" href="${link('individual')}">${T(c.hero.cta1)}<span class="arr">→</span></a><a class="btn btn-dark-ghost" href="${link('business')}">${T(c.hero.cta2)}<span class="arr">→</span></a></div></section>`,
    ld: [ldPerson(x)]
  };
};

PAGES.cases = x => {
  const { c, u, t, T, esc: e } = x;
  const C = c.cases;
  const fields = ['context', 'request', 'initial', 'diagnostics', 'work', 'changes', 'feedback'];
  return {
    title: `${t(C.title)} — ${t(c.about.title)}`, description: t(C.subtitle),
    body: `${pageHero(x, { crumb: crumbs(x, [[null, u.nav.cases]]), title: T(C.title), text: T(C.subtitle) })}
<section class="sec sec-tight"><div class="wrap">
  ${(C.items || []).length ? `<div class="case-grid">${C.items.map(cs => `<article class="case reveal"><span class="tag">${e(u.caseTypes[cs.type] || cs.type)}</span><h3>${T(cs.title)}</h3><dl>${fields.filter(f => t(cs[f])).map(f => `<div><dt>${u.caseFields[f]}</dt><dd>${T(cs[f])}</dd></div>`).join('')}</dl></article>`).join('')}</div>`
    : `<div class="empty reveal"><p>${T(C.empty)}</p></div>`}
</div></section>
<section class="sec sec-tight light"><div class="wrap grid-2">
  <h2 class="h3 reveal">${T(C.structureTitle)}</h2>
  <ol class="res-list">${C.structure.map(s => `<li class="reveal">${T(s)}</li>`).join('')}</ol>
</div></section>
${contactBlock(x, 'individual')}`
  };
};

PAGES.media = x => {
  const { c, u, t, T, esc: e } = x;
  const M = c.media; const S = M.speaker;
  const items = (M.items || []).slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const types = [...new Set(items.map(m => m.type))];
  return {
    title: `${t(M.title)} — ${t(c.about.title)}`, description: `${t(M.subtitle)}. ${t(S.title)}.`,
    body: `${pageHero(x, { crumb: crumbs(x, [[null, u.nav.media]]), title: T(M.title), text: T(M.subtitle) })}
<section class="sec sec-tight"><div class="wrap">
  ${types.length > 1 ? `<div class="filters"><button class="on" data-filter="all">${u.allMedia}</button>${types.map(ty => `<button data-filter="${e(ty)}">${e(u.mediaTypes[ty] || ty)}</button>`).join('')}</div>` : ''}
  <div class="media-grid">${items.map(m => mediaCard(x, m)).join('')}</div>
</div></section>
<section class="sec light" id="speaker"><div class="wrap grid-2">
  <div><p class="kicker">Speaking</p><h2 class="h2 reveal">${T(S.title)}</h2><p class="txt reveal">${T(S.text)}</p>
    <h3 class="h3 reveal">${T(S.topicsTitle)}</h3><ol class="res-list">${S.topics.map(tp => `<li class="reveal">${T(tp)}</li>`).join('')}</ol>
    <h3 class="h3 reveal">${T(S.kitTitle)}</h3><ul class="list-check">${S.kit.map(k => `<li class="reveal">${T(k)}</li>`).join('')}</ul>
  </div>
  <div class="reveal">${forms(x, 'speaker', ['speaker'])}${photoSlot(x, 'speaking', u.photoSoon)}</div>
</div></section>`
  };
};

PAGES.contact = x => {
  const { c, u, T, esc: e } = x;
  const socials = (c.socials || []).filter(s => s.url);
  return {
    title: `${x.t(c.contact.title)} — ${x.t(c.about.title)}`, description: x.t(c.contact.text),
    body: `${pageHero(x, { crumb: crumbs(x, [[null, u.nav.contact]]), title: T(c.contact.title), text: T(c.contact.text) })}
<section class="sec sec-tight contact" id="individual"><div class="wrap grid-2">
  <div class="reveal" id="corporate">${forms(x, 'individual')}</div>
  <div>
    <div class="contact-links reveal">${c.site.email ? `<a href="mailto:${e(c.site.email)}">${e(c.site.email)}</a>` : ''}${c.site.phone ? `<a href="tel:${e(c.site.phone.replace(/\s/g, ''))}">${e(c.site.phone)}</a>` : ''}<span>${T(c.site.city)}</span></div>
    <div class="socials reveal">${socials.map(s => `<a class="soc" href="${e(s.url)}" target="_blank" rel="noopener" aria-label="${e(s.label)}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[s.id] || ''}</svg></a>`).join('')}</div>
    <div class="bot-note reveal"><b>${T(c.bot.name)}</b><p>${T(c.bot.note)}</p><button class="btn btn-ghost btn-sm" data-chat-open>${u.chatOpen}<span class="arr">→</span></button></div>
  </div>
</div></section>`
  };
};

PAGES.privacy = x => {
  const { c, u, T, esc: e } = x;
  const P = c.privacy;
  return {
    title: `${x.t(P.title)} — ${x.t(c.about.title)}`, description: x.t(P.title),
    body: `${pageHero(x, { crumb: crumbs(x, [[null, x.t(P.title)]]), title: T(P.title), text: `${u.updated}: ${e(P.updated)}` })}
<section class="sec sec-tight"><div class="wrap narrow-wrap privacy">${P.sections.map(s => `<h2 class="h3">${T(s.h)}</h2><p class="txt">${T(s.p)}</p>`).join('')}</div></section>`
  };
};

// ---------- JSON-LD ----------
function ldPerson(x) {
  const { c, t, siteUrl } = x;
  return { '@context': 'https://schema.org', '@type': 'Person', name: c.site.name, alternateName: c.site.nameRu, jobTitle: t(c.about.role), image: siteUrl + '/img/hero.jpg', url: siteUrl + '/' + x.L + '/', sameAs: (c.socials || []).filter(s => s.url).map(s => s.url), knowsAbout: ['Executive presence', 'Nonverbal communication', 'Perception management', 'Behavioral consulting', 'Negotiation', 'Kinesics'] };
}
function ldService(x, list) {
  const { c, t, siteUrl } = x;
  const items = list || [...c.programs.items, ...c.corporate.tiers];
  return { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: `${c.site.name} — ${c.site.direction}`, url: siteUrl + '/' + x.L + '/', image: siteUrl + '/img/og.jpg', areaServed: 'Worldwide', availableLanguage: ['ru', 'en'], address: { '@type': 'PostalAddress', addressLocality: 'Vilnius', addressCountry: 'LT' },
    hasOfferCatalog: { '@type': 'OfferCatalog', name: c.site.brand, itemListElement: items.map(p => ({ '@type': 'Offer', priceCurrency: c.site.currency || 'EUR', price: p.price == null ? undefined : p.price, itemOffered: { '@type': 'Service', name: `${t(p.name)} — ${t(p.sub)}`, description: t(p.short) } })) } };
}
function ldFaq(x) {
  const { c, t } = x;
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faq.map(f => ({ '@type': 'Question', name: t(f.q), acceptedAnswer: { '@type': 'Answer', text: t(f.a) } })) };
}

// ---------- layout ----------
function layout(x, page) {
  const { c, L, u, t, T, esc: e, link, asset, path, opts, siteUrl } = x;
  const socials = (c.socials || []).filter(s => s.url);
  const socialIcons = socials.map(s => `<a class="soc" href="${e(s.url)}" target="_blank" rel="noopener" aria-label="${e(s.label)}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[s.id] || ''}</svg></a>`).join('');
  const navKeys = ['individual', 'business', 'methodology', 'about', 'cases', 'media', 'contact'];
  const section = path.split('/')[0];
  const pathUrl = lng => siteUrl + '/' + lng + '/' + (path ? path + '/' : '');
  const products = [
    ...c.programs.items.map(p => ({ id: p.id, name: t(p.name) + ' · ' + t(p.sub), price: x.money(p.price, p.priceFrom), payLink: p.payLink || '', group: 'individual' })),
    ...c.corporate.tiers.map(p => ({ id: p.id, name: t(p.name) + ' · ' + t(p.sub), price: x.money(p.price, p.priceFrom), payLink: '', group: 'corporate' }))
  ];
  const cfg = {
    lang: L, api: opts.api || '/api', demo: !!opts.demo, products,
    bot: { name: t(c.bot.name), note: t(c.bot.note), greeting: t(c.bot.greeting), quick: c.bot.quick.map(q => t(q)) },
    ui: { form: u.form, chatPlaceholder: u.chatPlaceholder, orderTitle: u.orderTitle, requestProposal: u.requestProposal },
    tg: (c.socials.find(s => s.id === 'telegram') || {}).url || ''
  };
  return `<!doctype html>
<html lang="${L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(page.title)}</title>
<meta name="description" content="${e(page.description)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${e(pathUrl(L))}">
<link rel="alternate" hreflang="ru" href="${e(pathUrl('ru'))}">
<link rel="alternate" hreflang="en" href="${e(pathUrl('en'))}">
<link rel="alternate" hreflang="x-default" href="${e(pathUrl('ru'))}">
<meta property="og:type" content="website"><meta property="og:locale" content="${L === 'ru' ? 'ru_RU' : 'en_US'}">
<meta property="og:title" content="${e(page.title)}"><meta property="og:description" content="${e(page.description)}">
<meta property="og:image" content="${e(siteUrl + '/img/og.jpg')}"><meta property="og:url" content="${e(pathUrl(L))}">
<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#121214">
<link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Manrope:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${asset('css/site.css')}">
${(page.ld || []).map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
${opts.analytics || ''}
</head>
<body class="page-${e(section || 'home')}">
<header class="hdr">
  <a class="logo" href="${link('')}"><span class="logo-mark">TK</span><span class="logo-text">${e(L === 'ru' ? c.site.nameRu : c.site.name)}<small>${e(c.site.direction)}</small></span></a>
  <nav class="nav" aria-label="Main">${navKeys.map(k => `<a href="${link(k)}" class="${section === k ? 'on' : ''}">${u.nav[k]}</a>`).join('')}</nav>
  <div class="hdr-r">
    <div class="lang"><a href="${link(path, 'ru')}" class="${L === 'ru' ? 'on' : ''}" hreflang="ru">RU</a><a href="${link(path, 'en')}" class="${L === 'en' ? 'on' : ''}" hreflang="en">EN</a></div>
    <a class="btn btn-sm hdr-cta" href="${link('contact')}">${u.discuss}</a>
    <button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
  </div>
</header>
<main>${page.body}</main>
<footer class="ftr"><div class="wrap">
  <div class="ftr-top">
    <div class="ftr-brand"><span class="logo-mark">TK</span><div><b>${e(c.site.name)}</b><span>${e(c.site.brand)} · ${e(c.site.tagline)}</span></div></div>
    <nav class="ftr-nav">${navKeys.map(k => `<a href="${link(k)}">${u.nav[k]}</a>`).join('')}</nav>
    <div class="socials">${socialIcons}</div>
  </div>
  <p class="copy">© ${new Date().getFullYear()} ${e(L === 'ru' ? c.site.nameRu : c.site.name)}. ${u.rights} · <a href="${link('privacy')}">${u.privacy}</a></p>
</div></footer>

<div class="modal" id="order" hidden>
  <div class="modal-bg" data-close></div>
  <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="order-t">
    <button class="x" data-close aria-label="Close">×</button>
    <p class="kicker" id="order-k">${u.orderTitle}</p>
    <h3 id="order-t" class="h3"></h3><p class="order-price"></p>
    <form class="form" data-lead-form="order" novalidate>
      <input type="hidden" name="product"><input type="hidden" name="segment">
      <label><span>${u.form.name}</span><input name="name" required autocomplete="name" maxlength="100"></label>
      <label><span>${u.form.contact}</span><input name="contact" required maxlength="120"></label>
      <label class="corp-only"><span>${u.form.company}</span><input name="company" maxlength="120"></label>
      <label class="corp-only"><span>${u.form.team}</span><select name="team">${u.form.teamOpts.map(o => `<option>${o}</option>`).join('')}</select></label>
      <label class="ind-only"><span>${u.form.format}</span><select name="format"><option>${u.form.online}</option><option>${u.form.offline}</option></select></label>
      <label class="full"><span>${u.form.message}</span><textarea name="message" rows="3" maxlength="2000"></textarea></label>
      <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      ${consent(x)}
      <button class="btn full" type="submit">${u.form.submit}<span class="arr">→</span></button>
      <p class="form-msg full" role="status"></p>
    </form>
  </div>
</div>

<button class="chat-fab" data-chat-open aria-label="${u.chatOpen}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.2 3.6c-.5.4-1.3.1-1.3-.6V16A2.5 2.5 0 0 1 4 13.5v-8Z"/></svg></button>
<section class="chat" id="chat" hidden aria-label="${T(c.bot.name)}">
  <header class="chat-h"><span class="chat-ico">BIS</span><div><b>${T(c.bot.name)}</b><small>${T(c.bot.note)}</small></div><button class="x" data-chat-close aria-label="Close">×</button></header>
  <div class="chat-log" aria-live="polite"></div>
  <div class="chat-quick"></div>
  <form class="chat-f"><input name="m" autocomplete="off" placeholder="${u.chatPlaceholder}" maxlength="1000"><button aria-label="${u.chatSend}">↑</button></form>
</section>
<script>window.__TK=${JSON.stringify(cfg).replace(/</g, '\\u003c')};</script>
<script src="${asset('js/bot-engine.js')}" defer></script>
<script src="${asset('js/site.js')}" defer></script>
</body>
</html>`;
}

function renderPage(c, lang, path = '', opts = {}) {
  path = String(path || '').replace(/^\/+|\/+$/g, '');
  const parts = path ? path.split('/') : [];
  if (parts.length > 2) return null;
  const [a, b] = parts;
  const x = makeCtx(c, lang, path, opts);
  let page = null;
  if (!a) page = PAGES.home(x);
  else if (a === 'individual') page = b ? PAGES.program(x, b) : PAGES.individual(x);
  else if (a === 'business') page = b ? PAGES.solution(x, b) : PAGES.business(x);
  else if (!b && ['methodology', 'about', 'cases', 'media', 'contact', 'privacy'].includes(a)) page = PAGES[a](x);
  if (!page) return null;
  return layout(x, page);
}

function render(c, lang, opts = {}) { return renderPage(c, lang, '', opts); }

module.exports = { render, renderPage, listPages, UI, esc };
