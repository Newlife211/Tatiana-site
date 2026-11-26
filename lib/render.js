'use strict';
// Server-side renderer: builds fully indexable HTML for /ru/ and /en/ from content.json.

const UI = {
  ru: {
    nav: { system: 'Система', programs: 'Программы', corporate: 'Компаниям', media: 'Медиа', about: 'Обо мне', contact: 'Контакты' },
    businessKicker: 'Ценность', audienceKicker: 'Аудитория', methodKicker: 'Метод', details: 'Подробнее о программе', resultLabel: 'Результат', onRequest: 'По запросу',
    map: { main: 'Основной', yes: 'Да', no: '—', task: 'По задаче' },
    book: 'Записаться', order: 'Заказать', from: 'от', more: 'Подробнее', perPerson: '',
    problemKicker: 'Проблема', kinKicker: 'Основа', sysKicker: 'Авторская система', resKicker: 'Результат',
    progKicker: 'Частным клиентам', corpKicker: 'B2B', procKicker: 'Процесс', aboutKicker: 'Обо мне',
    mediaKicker: 'Медиа', faqKicker: 'Вопросы', faqTitle: 'Частые вопросы', contactKicker: 'Контакт', 
    contactTitle: 'Обсудим вашу задачу',
    contactText: 'Бесплатная 20-минутная консультация: разберём вашу ситуацию и цену вопроса, и я предложу формат работы — для вас лично или для команды. Или задайте вопрос цифровому консультанту прямо сейчас.',
    extrasTitle: 'Дополнительные форматы', corpCta: 'Запросить коммерческое предложение',
    allMedia: 'Все', mediaTypes: { event: 'Событие', talk: 'Выступление', live: 'Эфир', interview: 'Интервью', article: 'Статья' },
    form: { name: 'Имя', contact: 'Телефон, Telegram или e-mail', company: 'Компания (для B2B)', service: 'Интересует', message: 'Задача или вопрос', consent: 'Я согласен(на) на обработку персональных данных', submit: 'Отправить заявку', sending: 'Отправляем…', ok: 'Спасибо! Заявка отправлена — Татьяна скоро свяжется с вами.', err: 'Не удалось отправить. Напишите, пожалуйста, в Telegram.', general: 'Бесплатная консультация', date: 'Удобная дата / время', format: 'Формат', online: 'Онлайн', offline: 'Офлайн', pay: 'Оплатить онлайн' },
    orderTitle: 'Онлайн-заказ', chatOpen: 'Спросить консультанта', chatPlaceholder: 'Напишите сообщение…', chatSend: 'Отправить', chatOnline: 'онлайн · отвечает сразу',
    footer: 'Все права защищены.', privacy: 'Политика конфиденциальности', priceNote: 'Цены указаны в евро. Для компаний — по договору и счёту.',
    watch: 'Смотреть', read: 'Открыть'
  },
  en: {
    nav: { system: 'System', programs: 'Programs', corporate: 'Corporate', media: 'Media', about: 'About', contact: 'Contact' },
    businessKicker: 'Value', audienceKicker: 'Audience', methodKicker: 'Method', details: 'Program details', resultLabel: 'Result', onRequest: 'On request',
    map: { main: 'Core', yes: 'Yes', no: '—', task: 'As needed' },
    book: 'Book a call', order: 'Order', from: 'from', more: 'Learn more', perPerson: '',
    problemKicker: 'The problem', kinKicker: 'Foundation', sysKicker: 'Proprietary system', resKicker: 'Outcome',
    progKicker: 'For individuals', corpKicker: 'B2B', procKicker: 'Process', aboutKicker: 'About',
    mediaKicker: 'Media', faqKicker: 'Questions', faqTitle: 'FAQ', contactKicker: 'Contact',
    contactTitle: "Let's discuss your challenge",
    contactText: "A free 20-minute consultation: we'll look at your situation and what's at stake, and I'll suggest a format — for you personally or for your team. Or ask the digital consultant right now.",
    extrasTitle: 'Additional formats', corpCta: 'Request a proposal',
    allMedia: 'All', mediaTypes: { event: 'Event', talk: 'Talk', live: 'Live', interview: 'Interview', article: 'Article' },
    form: { name: 'Name', contact: 'Phone, Telegram or e-mail', company: 'Company (for B2B)', service: 'Interested in', message: 'Your goal or question', consent: 'I agree to the processing of my personal data', submit: 'Send request', sending: 'Sending…', ok: 'Thank you! Your request is in — Tatyana will contact you shortly.', err: 'Could not send. Please message on Telegram.', general: 'Free consultation', date: 'Preferred date / time', format: 'Format', online: 'Online', offline: 'In person', pay: 'Pay online' },
    orderTitle: 'Online order', chatOpen: 'Ask the consultant', chatPlaceholder: 'Type a message…', chatSend: 'Send', chatOnline: 'online · replies instantly',
    footer: 'All rights reserved.', privacy: 'Privacy policy', priceNote: 'Prices in EUR. Companies are invoiced under contract.',
    watch: 'Watch', read: 'Open'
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

function render(c, lang, opts = {}) {
  const L = UI[lang] ? lang : 'ru';
  const u = UI[L];
  const other = L === 'ru' ? 'en' : 'ru';
  const base = opts.assetBase || '/';
  const links = opts.links || { ru: '/ru/', en: '/en/' };
  const siteUrl = (c.site.url || '').replace(/\/$/, '');
  const t = v => (v && typeof v === 'object' && !Array.isArray(v)) ? (v[L] != null ? v[L] : v.ru || '') : (v == null ? '' : v);
  const T = v => esc(t(v));
  const asset = p => !p ? '' : /^https?:|^data:/.test(p) ? p : base + String(p).replace(/^\//, '');
  const cur = c.site.currencySymbol || '€';
  const money = (n, from) => n == null ? '' : `${from ? u.from + ' ' : ''}${Number(n).toLocaleString(L === 'ru' ? 'ru-RU' : 'en-US')} ${cur}`;
  const picture = (src, alt, cls = '', eager = false) => {
    const s = asset(src);
    const webp = s.replace(/\.(jpe?g|png)$/i, '.webp');
    const jpg = s.replace(/\.webp$/i, '.jpg');
    return `<picture class="${cls}"><source srcset="${esc(webp)}" type="image/webp"><img src="${esc(jpg)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
  };
  const socials = (c.socials || []).filter(s => s.url);
  const socialIcons = socials.map(s => `<a class="soc" href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.label)}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[s.id] || ''}</svg></a>`).join('');
  const seo = c.seo[L] || c.seo.ru;
  const allProducts = [
    ...c.programs.items.map(p => ({ id: p.id, name: t(p.name) + (p.sub ? ' · ' + t(p.sub) : ''), price: money(p.price, p.priceFrom), payLink: p.payLink || '', group: 'b2c' })),
    ...c.corporate.tiers.map(p => ({ id: p.id, name: t(p.name), price: p.price != null ? money(p.price, p.priceFrom) : u.onRequest, payLink: '', group: 'b2b' }))
  ];

  const media = (c.media.items || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const mediaTypes = [...new Set(media.map(m => m.type))];

  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'Person', name: t(c.about.title), alternateName: c.site.name, jobTitle: 'Behavioral Intelligence Strategist', description: t(c.about.role),
      image: siteUrl + '/img/hero.jpg', url: siteUrl + links[L], sameAs: socials.map(s => s.url),
      knowsAbout: ['Executive presence', 'Nonverbal communication', 'Negotiation', 'Perception management', 'Behavioral intelligence', 'Kinesics']
    },
    {
      '@context': 'https://schema.org', '@type': 'ProfessionalService', name: `${t(c.about.title)} — ${c.site.brand}`,
      url: siteUrl + links[L], image: siteUrl + '/img/og.jpg', areaServed: 'Worldwide', availableLanguage: ['ru', 'en'],
      address: { '@type': 'PostalAddress', addressLocality: 'Vilnius', addressCountry: 'LT' },
      hasOfferCatalog: {
        '@type': 'OfferCatalog', name: t(c.programs.title),
        itemListElement: [...c.programs.items, ...c.corporate.tiers].map(p => ({
          '@type': 'Offer', priceCurrency: c.site.currency || 'EUR', price: p.price == null ? undefined : p.price,
          itemOffered: { '@type': 'Service', name: t(p.name) + (p.sub ? ' — ' + t(p.sub) : ''), description: t(p.lead) }
        }))
      }
    },
    {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: c.faq.map(f => ({ '@type': 'Question', name: t(f.q), acceptedAnswer: { '@type': 'Answer', text: t(f.a) } }))
    }
  ];

  const clientCfg = {
    lang: L, api: opts.api || '/api', demo: !!opts.demo, products: allProducts,
    bot: { name: t(c.bot.name), greeting: t(c.bot.greeting), quick: c.bot.quick.map(q => t(q)) },
    ui: { form: u.form, chatPlaceholder: u.chatPlaceholder },
    tg: (c.socials.find(s => s.id === 'telegram') || {}).url || ''
  };

  const rawTitle = t(c.hero.title);
  let hl;
  if (/\*[^*]+\*/.test(rawTitle)) hl = esc(rawTitle).replace(/\*([^*]+)\*/g, '<em>$1</em>');
  else { const w = rawTitle.split(' '); hl = w.length > 2 ? `${esc(w.slice(0, -2).join(' '))} <em>${esc(w.slice(-2).join(' '))}</em>` : esc(rawTitle); }
  let secN = 0; const n = () => String(++secN).padStart(2, '0');

  return `<!doctype html>
<html lang="${L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(seo.title)}</title>
<meta name="description" content="${esc(seo.description)}">
<meta name="keywords" content="${esc(seo.keywords)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${esc(siteUrl + links[L])}">
<link rel="alternate" hreflang="ru" href="${esc(siteUrl + '/ru/')}">
<link rel="alternate" hreflang="en" href="${esc(siteUrl + '/en/')}">
<link rel="alternate" hreflang="x-default" href="${esc(siteUrl + '/ru/')}">
<meta property="og:type" content="website">
<meta property="og:locale" content="${L === 'ru' ? 'ru_RU' : 'en_US'}">
<meta property="og:title" content="${esc(seo.title)}">
<meta property="og:description" content="${esc(seo.description)}">
<meta property="og:image" content="${esc(siteUrl + '/img/og.jpg')}">
<meta property="og:url" content="${esc(siteUrl + links[L])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b0b0c">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Manrope:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="${asset('/img/hero.webp')}" type="image/webp">
<link rel="stylesheet" href="${base}css/site.css">
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
${opts.analytics || ''}
</head>
<body>
<div class="grain" aria-hidden="true"></div>
<header class="hdr" id="top">
  <a class="logo" href="${links[L]}" aria-label="${T(c.about.title)}"><span class="logo-mark">TK</span><span class="logo-text">${T(c.about.title)}<small>${esc(c.site.brand)}</small></span></a>
  <nav class="nav" aria-label="Main">
    <a href="#system">${u.nav.system}</a><a href="#business">${L === 'ru' ? 'Ценность' : 'Value'}</a><a href="#programs">${u.nav.programs}</a><a href="#corporate">${u.nav.corporate}</a><a href="#media">${u.nav.media}</a><a href="#about">${u.nav.about}</a><a href="#contact">${u.nav.contact}</a>
  </nav>
  <div class="hdr-r">
    <div class="lang"><a href="${links.ru}" class="${L === 'ru' ? 'on' : ''}" hreflang="ru">RU</a><a href="${links.en}" class="${L === 'en' ? 'on' : ''}" hreflang="en">EN</a></div>
    <a class="btn btn-sm" href="#contact" data-order="consult">${u.book}</a>
    <button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
  </div>
</header>

<main>
<section class="hero">
  <div class="hero-txt">
    <p class="eyebrow reveal">${T(c.hero.eyebrow)}</p>
    <h1 class="display reveal">${hl}</h1>
    <p class="lead reveal">${T(c.hero.subtitle)}</p>
    <p class="tagline reveal">${esc(c.site.tagline || '')}</p>
    <div class="cta-row reveal">
      <a class="btn" href="#programs">${T(c.hero.cta1)}<span class="arr">→</span></a>
      <button class="btn btn-ghost" data-chat-open>${T(c.hero.cta2)}</button>
    </div>
  </div>
  <div class="hero-img reveal">
    ${picture('/img/hero.webp', t(c.about.title), 'hero-pic', true)}
    <div class="hero-badge"><span class="dot"></span>${esc(c.site.brand)}</div>
    <svg class="hero-lines" viewBox="0 0 400 600" aria-hidden="true"><path d="M40 560 C 120 420, 60 300, 180 220 S 340 80, 380 20"/><path d="M10 420 C 90 360, 160 380, 220 300 S 300 160, 390 140"/></svg>
  </div>
  <div class="stats">
    ${c.stats.map(s => `<div class="stat reveal"><b>${esc(s.value)}</b><span>${T(s.label)}</span></div>`).join('')}
  </div>
</section>

<div class="ticker" aria-hidden="true"><div class="ticker-in">${Array(4).fill('<span>BEHAVIOR</span><i>✦</i><span>PERCEPTION</span><i>✦</i><span>PERFORMANCE</span><i>✦</i><span>EXECUTIVE PRESENCE</span><i>✦</i>').join('')}</div></div>

<section class="sec problem" id="problem">
  <div class="wrap grid-2">
    <div><p class="kicker">${n()} — ${u.problemKicker}</p><h2 class="h2 h2-long reveal">${T(c.problem.title)}</h2><p class="txt reveal">${T(c.problem.text)}</p></div>
    <div>
      <ul class="pain">${c.problem.points.map((p, i) => `<li class="reveal"><span>0${i + 1}</span>${T(p)}</li>`).join('')}</ul>
      <p class="punch reveal">${T(c.problem.punchline)}</p>
    </div>
  </div>
</section>

<section class="sec system" id="system">
  <div class="wrap">
    <p class="kicker">${n()} — ${u.sysKicker}</p>
    <p class="sys-kicker reveal">«${T(c.system.kicker)}»</p>
    <h2 class="h2 big reveal">${T(c.system.title)}</h2>
    <p class="txt narrow reveal">${T(c.system.subtitle)}</p>
    <p class="motto reveal">${T(c.system.motto)}</p>
    <div class="pillars">
      ${c.system.pillars.map((p, i) => `<article class="pillar reveal" style="--i:${i}"><div class="pillar-k">${esc(p.key)}</div><h3>${T(p.title)}</h3><p>${T(p.text)}</p><div class="pillar-n">0${i + 1}</div></article>`).join('')}
    </div>
  </div>
</section>

<section class="sec business" id="business">
  <div class="wrap">
    <p class="kicker">${n()} — ${u.businessKicker}</p>
    <div class="grid-2 al-end"><h2 class="h2 reveal">${T(c.business.title)}</h2><p class="txt reveal">${T(c.business.text)}</p></div>
    <ol class="chain reveal">${c.business.chain.map((s, i) => `<li><span>0${i + 1}</span>${T(s)}</li>`).join('')}</ol>
    <div class="grid-2 cost-wrap">
      <div><h3 class="h3 reveal">${T(c.business.costTitle)}</h3><ul class="costs">${c.business.costs.map(x => `<li class="reveal">${T(x)}</li>`).join('')}</ul><p class="invest reveal">${T(c.business.invest)}</p></div>
      <div class="theses">${c.business.theses.map(x => `<blockquote class="thesis reveal">${T(x)}</blockquote>`).join('')}</div>
    </div>
  </div>
</section>

<section class="sec audience" id="audience">
  <div class="wrap grid-2">
    <div class="aud-img reveal">${picture('/img/executive.webp', t(c.about.title), 'rounded')}</div>
    <div>
      <p class="kicker">${n()} — ${u.audienceKicker}</p>
      <h2 class="h2 reveal">${T(c.audience.title)}</h2>
      <p class="txt reveal">${T(c.audience.text)}</p>
      <ul class="res-list">${c.audience.primary.map(r => `<li class="reveal">${T(r)}</li>`).join('')}</ul>
      <div class="hr-box reveal"><h4>${T(c.audience.hrTitle)}</h4><p>${T(c.audience.hrText)}</p><a class="lnk" href="#corporate">${u.nav.corporate} →</a></div>
    </div>
  </div>
</section>

<section class="sec method" id="method">
  <div class="wrap">
    <p class="kicker">${n()} — ${u.methodKicker}</p>
    <div class="grid-2 al-end"><h2 class="h2 reveal">${T(c.methodology.title)}</h2><p class="txt reveal">${T(c.methodology.text)}</p></div>
    <div class="tools">${c.methodology.tools.map((x, i) => `<article class="tool reveal"><span class="num">${String(i + 1).padStart(2, '0')}</span><h3>${esc(x.key)}</h3><p>${T(x.text)}</p></article>`).join('')}</div>
    <div class="params reveal"><h4>${T(c.methodology.paramsTitle)}</h4><div class="param-row">${c.methodology.params.map(p => `<div class="param"><b>${esc(p.key)}</b><span>${T(p.label)}</span></div>`).join('')}</div></div>
    <div class="map reveal"><h4>${T(c.methodology.mapTitle)}</h4>
      <div class="map-scroll"><table><thead><tr><th></th>${c.programs.items.map(p => `<th>${T(p.name)}</th>`).join('')}</tr></thead>
      <tbody>${c.methodology.map.map(r => `<tr><th>${esc(r.tool)}</th>${r.cells.map(v => `<td class="c-${esc(v)}">${esc(u.map[v] || v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    </div>
  </div>
</section>

<section class="sec results">
  <div class="wrap grid-2">
    <div class="res-img reveal">${picture('/img/blazer-chin.webp', t(c.about.title), 'rounded')}</div>
    <div>
      <p class="kicker">${n()} — ${u.resKicker}</p>
      <h2 class="h2 reveal">${T(c.results.title)}</h2>
      <p class="txt reveal">${T(c.results.intro)}</p>
      <ol class="res-list num">${c.results.items.map(r => `<li class="reveal">${T(r)}</li>`).join('')}</ol>
      <blockquote class="quote reveal">${T(c.results.goal)}</blockquote>
    </div>
  </div>
</section>

<section class="sec programs" id="programs">
  <div class="wrap">
    <p class="kicker">${n()} — ${u.progKicker}</p>
    <div class="grid-2 al-end"><h2 class="h2 reveal">${T(c.programs.title)}</h2><p class="txt reveal">${T(c.programs.subtitle)}</p></div>
    <div class="cards">
      ${c.programs.items.map((p, i) => `<article class="card reveal ${p.featured ? 'featured' : ''}" id="p-${esc(p.id)}">
        <div class="card-top"><span class="tag">0${i + 1} · ${T(p.tag)}</span><h3>${T(p.name)}</h3><p class="card-sub">${T(p.sub)}</p><p class="card-hook">${T(p.hook)}</p><p class="card-lead">${T(p.lead)}</p></div>
        <div class="meta"><span>${T(p.duration)}</span><span>${T(p.format)}</span></div>
        <ul class="feat">${p.features.map(f => `<li>${T(f)}</li>`).join('')}</ul>
        ${(p.stages && p.stages.length) || p.result ? `<details class="more"><summary>${u.details}</summary>
          ${p.stages && p.stages.length ? `<ol class="stages">${p.stages.map(s => `<li><b>${esc(s.key)}</b><span>${T(s.text)}</span></li>`).join('')}</ol>` : ''}
          ${p.result ? `<p class="result"><b>${u.resultLabel}:</b> ${T(p.result)}</p>` : ''}
        </details>` : ''}
        <div class="card-bot"><div class="price">${money(p.price, p.priceFrom)}</div><button class="btn ${p.featured ? '' : 'btn-ghost'} btn-sm" data-order="${esc(p.id)}">${u.order}</button></div>
      </article>`).join('')}
    </div>
    <div class="start reveal"><h4>${T(c.programs.start.title)}</h4>
      <div class="start-grid">${c.programs.start.items.map(s => `<a href="#p-${esc(s.product)}" class="start-item"><span>→</span>${T(s.text)}</a>`).join('')}</div>
    </div>
  </div>
</section>

<section class="sec corporate light" id="corporate">
  <div class="wrap">
    <p class="kicker">${n()} — ${u.corpKicker}</p>
    <div class="grid-2 al-end"><h2 class="h2 reveal">${T(c.corporate.title)}</h2><p class="txt reveal">${T(c.corporate.subtitle)}</p></div>
    <div class="tiers">
      ${c.corporate.tiers.map((p, i) => `<article class="tier reveal ${p.featured ? 'featured' : ''}">
        <span class="tier-n">0${i + 1}</span><h3>${T(p.name)}</h3><p class="card-lead">${T(p.lead)}</p>
        <div class="meta"><span>${T(p.duration)}</span></div>
        <ul class="feat">${p.features.map(f => `<li>${T(f)}</li>`).join('')}</ul>
        <div class="card-bot"><div class="price">${p.price != null ? money(p.price, p.priceFrom) : u.onRequest}</div><button class="btn btn-sm ${p.featured ? '' : 'btn-dark-ghost'}" data-order="${esc(p.id)}">${u.order}</button></div>
      </article>`).join('')}
    </div>
    <div class="extras reveal">
      <h4>${u.extrasTitle}</h4>
      ${c.corporate.extras.map(x => `<div class="extra"><span>${T(x.name)}</span><b>${x.price != null ? money(x.price) : ''} <small>${T(x.unit)}</small></b></div>`).join('')}
      <div class="extras-cta"><p class="note">${u.priceNote}</p><button class="btn btn-dark" data-order="corporate">${u.corpCta}<span class="arr">→</span></button></div>
    </div>
  </div>
</section>

<section class="sec process">
  <div class="wrap">
    <p class="kicker">${n()} — ${u.procKicker}</p>
    <h2 class="h2 reveal">${T(c.process.title)}</h2>
    <ol class="steps">${c.process.steps.map((s, i) => `<li class="reveal"><span class="step-n">${i + 1}</span><h3>${T(s.title)}</h3><p>${T(s.text)}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="sec about" id="about">
  <div class="wrap grid-2">
    <div class="about-imgs reveal">
      ${picture('/img/portrait-shirt.webp', t(c.about.title), 'a1')}
      ${picture('/img/blazer-standing.webp', t(c.about.title), 'a2')}
    </div>
    <div>
      <p class="kicker">${n()} — ${u.aboutKicker}</p>
      <h2 class="h2 reveal">${T(c.about.title)}</h2>
      <p class="role reveal">${T(c.about.role)}</p>
      ${c.about.paragraphs.map(p => `<p class="txt reveal">${T(p)}</p>`).join('')}
      ${(c.about.companies || []).length ? `<div class="companies reveal"><span>${T(c.about.experienceTitle)}</span><div>${c.about.companies.map(x => `<b>${esc(x)}</b>`).join('<i>·</i>')}</div></div>` : ''}
      <ul class="facts">${c.about.facts.map(f => `<li class="reveal">${T(f)}</li>`).join('')}</ul>
      <blockquote class="quote reveal">${T(c.about.quote)}</blockquote>
      <div class="signature reveal">${esc(c.site.name)}</div>
    </div>
  </div>
</section>

${(c.testimonials || []).length ? `<section class="sec testi"><div class="wrap"><div class="testi-row">${c.testimonials.map(x => `<figure class="testi-card reveal"><blockquote>${T(x.text)}</blockquote><figcaption><b>${T(x.name)}</b><span>${T(x.role)}</span></figcaption></figure>`).join('')}</div></div></section>` : ''}

<section class="cta-band">
  <div class="wrap cta-in">
    <h2 class="h2 reveal">${T(c.cta.title)}</h2>
    <div class="reveal"><p class="txt">${T(c.cta.text)}</p><button class="btn" data-order="body-scan">${T(c.cta.button)}<span class="arr">→</span></button></div>
  </div>
</section>

<section class="sec media" id="media">
  <div class="wrap">
    <p class="kicker">${n()} — ${u.mediaKicker}</p>
    <div class="grid-2 al-end"><h2 class="h2 reveal">${T(c.media.title)}</h2><p class="txt reveal">${T(c.media.subtitle)}</p></div>
    <div class="filters" role="tablist"><button class="on" data-filter="all">${u.allMedia}</button>${mediaTypes.map(ty => `<button data-filter="${esc(ty)}">${esc(u.mediaTypes[ty] || ty)}</button>`).join('')}</div>
    <div class="media-grid">
      ${media.map(m => `<article class="m-card reveal" data-type="${esc(m.type)}">
        <div class="m-img">${m.image ? picture(m.image, t(m.title)) : ''}<span class="m-type">${esc(u.mediaTypes[m.type] || m.type)}</span>${m.video ? '<span class="m-play">▶</span>' : ''}</div>
        <div class="m-body"><time datetime="${esc(m.date)}">${esc(new Date(m.date).toLocaleDateString(L === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))}</time><h3>${T(m.title)}</h3><p>${T(m.text)}</p>
        ${m.video ? `<a class="lnk" href="${esc(m.video)}" target="_blank" rel="noopener">${u.watch} →</a>` : m.url ? `<a class="lnk" href="${esc(m.url)}" target="_blank" rel="noopener">${u.read} →</a>` : ''}</div>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="sec faq">
  <div class="wrap grid-2">
    <div><p class="kicker">${n()} — ${u.faqKicker}</p><h2 class="h2 reveal">${u.faqTitle}</h2></div>
    <div class="faq-list">${c.faq.map(f => `<details class="reveal"><summary>${T(f.q)}</summary><p>${T(f.a)}</p></details>`).join('')}</div>
  </div>
</section>

<section class="sec contact" id="contact">
  <div class="wrap grid-2">
    <div>
      <p class="kicker">${n()} — ${u.contactKicker}</p>
      <h2 class="h2 reveal">${u.contactTitle}</h2>
      <p class="txt reveal">${u.contactText}</p>
      <div class="contact-links reveal">
        ${c.site.email ? `<a href="mailto:${esc(c.site.email)}">${esc(c.site.email)}</a>` : ''}
        ${c.site.phone ? `<a href="tel:${esc(c.site.phone.replace(/\s/g, ''))}">${esc(c.site.phone)}</a>` : ''}
        <span>${T(c.site.city)}</span>
      </div>
      <div class="socials reveal">${socialIcons}</div>
      <button class="btn btn-ghost reveal" data-chat-open>${u.chatOpen}<span class="arr">→</span></button>
    </div>
    <form class="form reveal" data-lead-form="contact" novalidate>
      <label><span>${u.form.name}</span><input name="name" required autocomplete="name" maxlength="100"></label>
      <label><span>${u.form.contact}</span><input name="contact" required autocomplete="tel" maxlength="120"></label>
      <label><span>${u.form.company}</span><input name="company" autocomplete="organization" maxlength="120"></label>
      <label><span>${u.form.service}</span><select name="product"><option value="consult">${u.form.general}</option>${allProducts.map(p => `<option value="${esc(p.id)}">${esc(p.name)} — ${esc(p.price)}</option>`).join('')}</select></label>
      <label class="full"><span>${u.form.message}</span><textarea name="message" rows="4" maxlength="2000"></textarea></label>
      <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="chk full"><input type="checkbox" name="consent" required checked><span>${u.form.consent}</span></label>
      <button class="btn full" type="submit">${u.form.submit}<span class="arr">→</span></button>
      <p class="form-msg full" role="status"></p>
    </form>
  </div>
</section>
</main>

<footer class="ftr">
  <div class="wrap ftr-in">
    <div><span class="logo-mark">TK</span><p>${T(c.about.title)} · ${esc(c.site.brand)}</p></div>
    <div class="socials">${socialIcons}</div>
    <p class="copy">© ${new Date().getFullYear()} ${T(c.about.title)}. ${u.footer} · <a href="#" data-privacy>${u.privacy}</a></p>
    <p class="copy privacy-txt" hidden>${L === 'ru' ? 'Данные из форм и чата используются только для связи с вами по вашему запросу и не передаются третьим лицам. Чтобы удалить свои данные, напишите на e-mail, указанный на сайте.' : 'Data from forms and chat is used only to contact you about your request and is never shared with third parties. To delete your data, write to the e-mail on this site.'}</p>
  </div>
</footer>

<!-- Order modal -->
<div class="modal" id="order" hidden>
  <div class="modal-bg" data-close></div>
  <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="order-t">
    <button class="x" data-close aria-label="Close">×</button>
    <p class="kicker">${u.orderTitle}</p>
    <h3 id="order-t" class="h3"></h3><p class="order-price"></p>
    <form class="form" data-lead-form="order" novalidate>
      <input type="hidden" name="product">
      <label><span>${u.form.name}</span><input name="name" required autocomplete="name" maxlength="100"></label>
      <label><span>${u.form.contact}</span><input name="contact" required maxlength="120"></label>
      <label class="b2b-only"><span>${u.form.company}</span><input name="company" maxlength="120"></label>
      <label><span>${u.form.format}</span><select name="format"><option>${u.form.online}</option><option>${u.form.offline}</option></select></label>
      <label class="full"><span>${u.form.date}</span><input name="date" maxlength="120"></label>
      <label class="full"><span>${u.form.message}</span><textarea name="message" rows="3" maxlength="2000"></textarea></label>
      <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="chk full"><input type="checkbox" name="consent" required checked><span>${u.form.consent}</span></label>
      <button class="btn full" type="submit">${u.form.submit}<span class="arr">→</span></button>
      <p class="form-msg full" role="status"></p>
    </form>
  </div>
</div>

<!-- AI consultant -->
<button class="chat-fab" data-chat-open aria-label="${u.chatOpen}">
  ${picture('/img/blazer-chin.webp', '', 'fab-pic')}<span class="fab-dot"></span><span class="fab-label">${u.chatOpen}</span>
</button>
<section class="chat" id="chat" hidden aria-label="${T(c.bot.name)}">
  <header class="chat-h">${picture('/img/blazer-chin.webp', '', 'chat-ava')}<div><b>${T(c.bot.name)}</b><small>${u.chatOnline}</small></div><button class="x" data-chat-close aria-label="Close">×</button></header>
  <div class="chat-log" aria-live="polite"></div>
  <div class="chat-quick"></div>
  <form class="chat-f"><input name="m" autocomplete="off" placeholder="${u.chatPlaceholder}" maxlength="1000"><button aria-label="${u.chatSend}">↑</button></form>
</section>

<script>window.__TK=${JSON.stringify(clientCfg).replace(/</g, '\\u003c')};</script>
<script src="${base}js/bot-engine.js" defer></script>
<script src="${base}js/site.js" defer></script>
</body>
</html>`;
}

module.exports = { render, UI, esc };
