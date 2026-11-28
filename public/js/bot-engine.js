/* Scripted consultant engine. Used as the offline fallback on the server (no AI key)
   and as the in-browser demo. UMD: works in Node (require) and in the browser (window.TKBot). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TKBot = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const INTENTS = [
    { id: 'pricing', re: /цен|стоим|сколько|прайс|тариф|price|cost|how much|fee/i },
    { id: 'corporate', re: /команд|компан|корпорат|сотрудник|отдел|hr|переговорщик|для бизнеса|team|company|corporate|staff|employees|workshop|negotiators/i },
    { id: 'negotiation', re: /перегов|продаж|сделк|давлен|клиент|negotiat|sales|deal|pressure/i },
    { id: 'speaking', re: /выступ|сцен|публичн|камер|эфир|презентац|инвест|питч|собесед|speak|stage|talk|camera|present|keynote|investor|pitch|interview/i },
    { id: 'leadership', re: /руковод|лидер|авторитет|управл|топ|ceo|директор|lead|manag|authority|executive/i },
    { id: 'confidence', re: /уверен|страх|зажат|стесн|харизм|впечатлен|знакомств|свидан|confiden|shy|fear|charism|impression|dating|network/i },
    { id: 'what', re: /что такое|кинетик|как это работает|что вы делаете|систем|метод|what is|kinesics|how does|what do you|method|system/i }
  ];

  const T = {
    ru: {
      intro: 'Чтобы подобрать формат точнее, расскажите в двух словах, где вы хотите видеть изменения?',
      pricing: 'Индивидуальные программы:\n• BODY SCAN — аудит невербального поведения, 1 сессия — 120 €\n• PRESENCE CODE — новый невербальный код, 5 сессий — 490 €\n• PRESENCE STRATEGY — подготовка к ситуации высокой ставки, 3 сессии — от 590 €\n• PRESENCE ADVISORY — 3 месяца сопровождения, 8 сессий — 2 100 €\nДля компаний (ориентир, итог — после брифа): BEHAVIORAL TEAM AUDIT — от 2 400 €, BEHAVIORAL CASE LAB — от 1 900 € за день, PRESENCE STRATEGY (симуляция переговоров) — от 790 € за участника, BEHAVIORAL ADVISORY — от 3 900 €.\n\nТочный формат Татьяна подберёт на бесплатной 20-минутной консультации.',
      corporate: 'Для компаний есть четыре решения: BEHAVIORAL TEAM AUDIT — аудит поведения команды на реальных встречах; BEHAVIORAL CASE LAB — тренинги на ваших кейсах в формате «СТОП-КАДР → ПЕРЕЗАПУСК»; PRESENCE STRATEGY — симуляция важных переговоров (Behavioral Sales Stress Test); BEHAVIORAL ADVISORY — консалтинг руководителей.',
      negotiation: 'В переговорах собеседник может не знать, почему он вам не доверяет, — но это не значит, что он вам доверяет. Под конкретные переговоры подходит PRESENCE STRATEGY: 3 сессии, анализ ситуации, поведенческая модель и отработка стресс-сценариев — возражений, давления, перебиваний.',
      speaking: 'Для выступления, питча или встречи с инвестором важно, как вы входите в контакт, держите внимание и реагируете на неудобные вопросы. PRESENCE STRATEGY готовит именно к такой ситуации — с репетицией и видеоанализом.',
      leadership: 'Авторитет руководителя во многом считывается без слов — по тому, как вы держите паузу, занимаете пространство и реагируете на давление. Для руководителей и собственников есть PRESENCE ADVISORY — 3 месяца сопровождения с разбором ваших реальных переговоров и встреч.',
      confidence: 'Уверенное поведение — это не одна правильная поза, а система, которая не ломается под нагрузкой. Её формирует программа PRESENCE CODE: 5 сессий, от расшифровки вашего кода до новой модели поведения. Начать можно с BODY SCAN.',
      what: 'Behavioral Intelligence System — авторская система Татьяны: поведение → восприятие → решения других людей → результат. В основе — кинетика и анализ невербального поведения, но цель — стратегия под ваши ситуации высокой ставки, а не «правильные позы». Работа идёт по трём уровням: Тело, Смыслы, Стратегия.',
      general: 'Понимаю. Быть профессионалом и восприниматься как профессионал — не одно и то же. Обычно начинаем с BODY SCAN (120 €): видеоанализ, Behavioral Profile по 7 параметрам и маршрутная карта.',
      offer: 'Хотите, я запишу вас на бесплатную 20-минутную консультацию к Татьяне? Она разберёт вашу ситуацию и предложит формат.',
      yes: 'Да, записаться', more: 'Расскажите подробнее', prices: 'Сколько стоит?',
      askName: 'Отлично! Как к вам обращаться?',
      askContact: n => `Приятно познакомиться, ${n}! Оставьте, пожалуйста, телефон, Telegram или e-mail — как удобнее связаться.`,
      badContact: 'Похоже, контакт неполный. Укажите телефон, @telegram или e-mail.',
      askTime: 'Когда вам удобно созвониться? Например: «завтра после 15:00» или «в будни утром».',
      done: n => `Готово, ${n}! Я передала заявку Татьяне — она свяжется с вами в ближайшее время и подтвердит время консультации. Если появятся вопросы — пишите здесь.`,
      after: 'Заявка уже у Татьяны. Могу ещё что-то подсказать — о программах, кинетике или стоимости?',
      morePrompt: 'Конечно. Что для вас сейчас важнее всего: переговоры, выступление или встреча с инвестором, лидерство или задача для компании?',
      quickTopics: ['Переговоры', 'Выступление / инвестор', 'Для компании', 'Лидерство']
    },
    en: {
      intro: 'To suggest the right format, tell me briefly where you want to see change?',
      pricing: 'Individual programs:\n• BODY SCAN — nonverbal audit, 1 session — €120\n• PRESENCE CODE — a new nonverbal code, 5 sessions — €490\n• PRESENCE STRATEGY — high-stakes preparation, 3 sessions — from €590\n• PRESENCE ADVISORY — 3 months, 8 sessions — €2,100\nFor companies (indicative, final after a brief): BEHAVIORAL TEAM AUDIT — from €2,400, BEHAVIORAL CASE LAB — from €1,900 per day, PRESENCE STRATEGY (negotiation simulation) — from €790 per participant, BEHAVIORAL ADVISORY — from €3,900.\n\nTatyana will pick the exact format on a free 20-minute call.',
      corporate: 'For companies there are four solutions: BEHAVIORAL TEAM AUDIT — team behaviour audit on real meetings; BEHAVIORAL CASE LAB — training on your cases in the STOP-FRAME → RESTART format; PRESENCE STRATEGY — simulation of key negotiations (Behavioral Sales Stress Test); BEHAVIORAL ADVISORY — executive advisory.',
      negotiation: 'In negotiations your counterpart may not know why they don\'t trust you — that doesn\'t mean they do. For a specific negotiation there is PRESENCE STRATEGY: 3 sessions, situation analysis, a behaviour model and rehearsal of stress scenarios — objections, pressure, interruptions.',
      speaking: 'For a keynote, pitch or investor meeting what matters is how you make contact, hold attention and react to awkward questions. PRESENCE STRATEGY prepares you for exactly that — with rehearsal and video review.',
      leadership: 'A leader\'s authority is largely read without words — how you hold a pause, take up space and react to pressure. For executives and owners there is PRESENCE ADVISORY — 3 months of advisory with reviews of your real negotiations and meetings.',
      confidence: 'Confident behaviour isn\'t one correct pose — it\'s a system that holds under pressure. PRESENCE CODE builds it in 5 sessions, from decoding your behaviour to a new model. A BODY SCAN is a good start.',
      what: 'The Behavioral Intelligence System is Tatyana\'s proprietary system: behaviour → perception → other people\'s decisions → results. It builds on kinesics and nonverbal analysis, but the goal is a strategy for your high-stakes situations, not "correct poses". It works on three layers: Body, Meaning, Strategy.',
      general: 'I see. Being a professional and being perceived as one are not the same thing. We usually start with a BODY SCAN (€120): video analysis, a 7-parameter Behavioral Profile and a roadmap.',
      offer: 'Shall I book you a free 20-minute consultation with Tatiana? She will look at your situation and suggest a format.',
      yes: 'Yes, book me', more: 'Tell me more', prices: 'How much?',
      askName: 'Great! What is your name?',
      askContact: n => `Nice to meet you, ${n}! Please leave a phone number, Telegram or e-mail — whichever is easiest.`,
      badContact: 'That contact looks incomplete. Please add a phone, @telegram or e-mail.',
      askTime: 'When is a good time for a call? E.g. "tomorrow after 3 pm" or "weekday mornings".',
      done: n => `Done, ${n}! I've passed your request to Tatiana — she will contact you shortly to confirm the time. Feel free to ask anything else here.`,
      after: 'Your request is with Tatiana. Anything else I can help with — programs, kinesics or pricing?',
      morePrompt: 'Of course. What matters most right now: negotiation, a talk or investor meeting, leadership or a company need?',
      quickTopics: ['Negotiation', 'Talk / investor', 'For my company', 'Leadership']
    }
  };

  const PRODUCT_BY_INTENT = { negotiation: 'presence-strategy', speaking: 'presence-strategy', leadership: 'presence-advisory', confidence: 'presence-code', corporate: 'team-audit', pricing: '', what: 'body-scan', general: 'body-scan' };

  function detect(text) {
    for (const i of INTENTS) if (i.re.test(text)) return i.id;
    return 'general';
  }
  function isYes(text) { return /^(да|ага|хочу|давай|запис|конечно|ок|yes|yep|sure|book|ok|okay|please)/i.test(text.trim()); }
  function validContact(s) {
    const v = s.trim();
    return /@\w{3,}/.test(v) || /^[\w.+-]+@[\w-]+\.[\w.]+$/.test(v) || v.replace(/\D/g, '').length >= 7 || /t\.me\//i.test(v);
  }

  function start(lang) {
    return { state: { step: 'intent', notes: [] } };
  }

  function handle(lang, text, state) {
    const t = T[lang] || T.ru;
    state = state || { step: 'intent', notes: [] };
    const s = Object.assign({ notes: [] }, state);
    const msg = String(text || '').trim().slice(0, 1000);
    const res = (reply, quick, extra) => Object.assign({ reply, quick: quick || [], state: s }, extra || {});

    if (s.step === 'name') { s.name = msg.slice(0, 60); s.step = 'contact'; return res(t.askContact(s.name)); }
    if (s.step === 'contact') {
      if (!validContact(msg)) return res(t.badContact);
      s.contact = msg.slice(0, 120); s.step = 'time'; return res(t.askTime);
    }
    if (s.step === 'time') {
      s.time = msg.slice(0, 120); s.step = 'done';
      return res(t.done(s.name), [], {
        lead: { name: s.name, contact: s.contact, time: s.time, need: s.notes.join(' | ').slice(0, 800), intent: s.intent || 'general', product: PRODUCT_BY_INTENT[s.intent] || 'consult' }
      });
    }
    if (s.step === 'offer') {
      if (isYes(msg) || msg === t.yes) { s.step = 'name'; return res(t.askName); }
      if (msg === t.more) { s.step = 'intent'; return res(t.morePrompt, t.quickTopics); }
    }
    if (s.step === 'done') {
      const i = detect(msg);
      if (i !== 'general') return res(t[i], [t.prices]);
      return res(t.after, [t.prices]);
    }
    // intent step (or free text at offer step)
    s.notes.push(msg);
    const intent = detect(msg);
    if (!s.intent || intent !== 'general') s.intent = intent;
    s.step = 'offer';
    if (intent === 'general' && s.notes.length === 1 && msg.length < 12) {
      s.step = 'intent';
      return res(t.intro, t.quickTopics);
    }
    return res(t[intent] + '\n\n' + t.offer, [t.yes, t.more, ...(intent === 'pricing' ? [] : [t.prices])]);
  }

  return { start, handle, detect, validContact };
}));
