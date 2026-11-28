/* BIS Assistant — scripted engine. Used as the offline fallback on the server (no AI key)
   and in the static preview. UMD: Node (require) and browser (window.TKBot).
   Prices always come from the site catalog passed in opts.catalog — never hardcoded. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TKBot = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const RE = {
    corporate: /компан|команд|корпорат|сотрудник|отдел|менеджер|бизнес-решен|для бизнеса|hr|company|team|corporate|staff|employees|business/i,
    personal: /себя|лично|индивид|myself|personal|individual|для меня/i,
    meeting: /встреч|перегов|выступ|инвест|презентац|собесед|питч|сделк|meeting|negotiat|talk|pitch|investor|interview|present/i,
    habits: /привычк|уверен|зажат|волн|систем|поведени|habit|confiden|nervous|behaviou?r/i,
    leader: /руковод|лидер|ceo|собственник|директор|авторитет|lead|executive|owner|authority/i,
    audit: /аудит|диагност|проанализир|audit|diagnos/i,
    training: /тренинг|обучен|кейс|лаборатор|training|workshop|case/i,
    price: /цен|стоим|сколько|прайс|price|cost|how much|fee/i,
    method: /метод|систем|как работает|кинетик|method|system|how does|kinesics/i,
    yes: /^(да|ага|хочу|давай|конечно|ок|передай|yes|yep|sure|ok|okay|please)/i
  };

  const T = {
    ru: {
      askWho: 'Подскажите, вы ищете работу для себя или для команды / компании?',
      askNeedP: 'Что сейчас важнее: подготовиться к конкретной важной встрече, системно изменить привычные модели поведения, долгосрочно развивать лидерское присутствие — или сначала посмотреть на себя со стороны?',
      askNeedC: 'Какая задача у компании: понять, как сотрудники ведут себя на реальных встречах, обучить команду на ваших кейсах, подготовить менеджера к важным переговорам или поработать с руководителем индивидуально?',
      quickP: ['Важная встреча', 'Изменить привычки', 'Лидерское присутствие', 'Посмотреть со стороны'],
      quickC: ['Аудит команды', 'Тренинг на кейсах', 'Подготовка к переговорам', 'Консалтинг руководителя'],
      rec: {
        'body-scan': 'Для начала подойдёт BODY SCAN — аудит невербального поведения: видеоанализ, сильные стороны, зоны развития и маршрутная карта. Это рекомендуемая, но не обязательная точка входа.',
        'presence-strategy': 'Под конкретную встречу подходит PRESENCE STRATEGY: 3 сессии — анализ ситуации, проектирование поведения и репетиция, включая неожиданные вопросы и возражения.',
        'presence-code': 'Чтобы системно изменить привычные модели, подходит PRESENCE CODE: 5 сессий по этапам DECODE → STABILIZE → EXPAND → REFINE → INTEGRATE.',
        'presence-advisory': 'Для долгосрочного развития присутствия — PRESENCE ADVISORY: 3 месяца индивидуального консалтинга с разбором ваших реальных встреч и выступлений.',
        'team-audit': 'Для этого есть BEHAVIORAL TEAM AUDIT — диагностика поведения сотрудников на реальных встречах: Behavioral SWOT, карта команды и рекомендации руководителю.',
        'case-lab': 'Подойдёт BEHAVIORAL CASE LAB — тренинг на реальных кейсах компании в формате «СТОП-КАДР → ПЕРЕЗАПУСК».',
        'corp-presence-strategy': 'Подойдёт PRESENCE STRATEGY для компаний — Behavioral Sales Stress Test: три раунда симуляции и оценка по шести параметрам.',
        'behavioral-advisory': 'Подойдёт BEHAVIORAL ADVISORY — индивидуальный поведенческий консалтинг для собственника или руководителя.'
      },
      price: p => `Ориентир по стоимости: ${p.price}.`,
      corpNote: 'Для компаний итоговое предложение формируется после брифа.',
      offer: 'Хотите, я передам ваш запрос Татьяне? Она свяжется с вами и предложит подходящий формат.',
      yes: 'Да, передать запрос', more: 'Другие варианты', priceBtn: 'Все цены',
      askName: 'Как к вам обращаться?',
      askContact: n => `${n}, оставьте телефон, Telegram или e-mail для связи. Отправляя контакт, вы соглашаетесь с политикой конфиденциальности сайта.`,
      badContact: 'Похоже, контакт неполный. Укажите телефон, @telegram или e-mail.',
      askCompany: 'Как называется компания и сколько человек в команде?',
      done: n => `Спасибо, ${n}! Я передала запрос Татьяне — она свяжется с вами лично.`,
      doneDemo: n => `Спасибо, ${n}! Это превью сайта: здесь запросы не отправляются. На рабочем сайте запрос сразу уйдёт Татьяне.`,
      after: 'Запрос уже у Татьяны. Могу подсказать что-то ещё о программах?',
      method: 'Behavioral Intelligence System работает с наблюдаемым поведением на трёх уровнях: Тело, Смыслы, Стратегия. Подробности — в разделе «Методология». Я помогаю только с выбором формата и не провожу диагностику.',
      allPrices: list => 'Стоимость программ:\n' + list
    },
    en: {
      askWho: 'Are you looking for yourself or for a team / company?',
      askNeedP: 'What matters most now: preparing for a specific important meeting, changing habitual behaviour systematically, developing leadership presence long-term — or first seeing yourself from the outside?',
      askNeedC: "What's the company's task: understand how employees behave in real meetings, train the team on your cases, prepare a manager for key negotiations, or work individually with an executive?",
      quickP: ['Important meeting', 'Change habits', 'Leadership presence', 'See myself from outside'],
      quickC: ['Team audit', 'Case-based training', 'Negotiation prep', 'Executive advisory'],
      rec: {
        'body-scan': 'A good start is BODY SCAN — a nonverbal behaviour audit: video analysis, strengths, growth areas and a roadmap. It is the recommended, but not mandatory, entry point.',
        'presence-strategy': 'For a specific meeting there is PRESENCE STRATEGY: 3 sessions — situation analysis, behaviour design and rehearsal, including unexpected questions and objections.',
        'presence-code': 'To change habitual patterns systematically: PRESENCE CODE — 5 sessions through DECODE → STABILIZE → EXPAND → REFINE → INTEGRATE.',
        'presence-advisory': 'For long-term development of presence: PRESENCE ADVISORY — 3 months of individual advisory with reviews of your real meetings and talks.',
        'team-audit': 'That is BEHAVIORAL TEAM AUDIT — diagnosis of employee behaviour in real meetings: Behavioral SWOT, team map and recommendations for leadership.',
        'case-lab': 'BEHAVIORAL CASE LAB fits — training on your real company cases in the STOP-FRAME → RESTART format.',
        'corp-presence-strategy': 'PRESENCE STRATEGY for companies fits — the Behavioral Sales Stress Test: three simulation rounds and assessment across six parameters.',
        'behavioral-advisory': 'BEHAVIORAL ADVISORY fits — individual behavioural consulting for an owner or executive.'
      },
      price: p => `Indicative price: ${p.price}.`,
      corpNote: 'For companies the final proposal follows a brief.',
      offer: 'Shall I pass your request to Tatiana? She will contact you and suggest the right format.',
      yes: 'Yes, pass it on', more: 'Other options', priceBtn: 'All prices',
      askName: 'What is your name?',
      askContact: n => `${n}, please leave a phone, Telegram or e-mail. By sending your contact you agree to the site's privacy policy.`,
      badContact: 'That contact looks incomplete. Please add a phone, @telegram or e-mail.',
      askCompany: 'What is the company name and how big is the team?',
      done: n => `Thank you, ${n}! I've passed your request to Tatiana — she will contact you personally.`,
      doneDemo: n => `Thank you, ${n}! This is a site preview: requests are not sent here. On the live site it goes straight to Tatiana.`,
      after: 'Your request is with Tatiana. Anything else about the programs?',
      method: 'The Behavioral Intelligence System works with observable behaviour on three levels: Body, Meaning, Strategy. See the Methodology page for details. I only help you choose a format and don\'t run diagnostics.',
      allPrices: list => 'Program prices:\n' + list
    }
  };

  function pickProduct(text, seg) {
    if (seg === 'corporate') {
      if (RE.audit.test(text)) return 'team-audit';
      if (RE.training.test(text)) return 'case-lab';
      if (RE.meeting.test(text)) return 'corp-presence-strategy';
      if (RE.leader.test(text)) return 'behavioral-advisory';
      return null;
    }
    if (RE.meeting.test(text)) return 'presence-strategy';
    if (RE.leader.test(text) || /присутств|presence/i.test(text)) return 'presence-advisory';
    if (RE.habits.test(text)) return 'presence-code';
    if (/со стороны|outside|диагност|scan/i.test(text)) return 'body-scan';
    return null;
  }
  function validContact(s) {
    const v = s.trim();
    return /@\w{3,}/.test(v) || /^[\w.+-]+@[\w-]+\.[\w.]+$/.test(v) || v.replace(/\D/g, '').length >= 7 || /t\.me\//i.test(v);
  }

  function handle(lang, text, state, opts) {
    const t = T[lang] || T.ru;
    opts = opts || {};
    const catalog = opts.catalog || [];
    const find = id => catalog.find(p => p.id === id);
    const s = Object.assign({ step: 'who', notes: [] }, state || {});
    const msg = String(text || '').trim().slice(0, 1000);
    const res = (reply, quick, extra) => Object.assign({ reply, quick: quick || [], state: s }, extra || {});
    const priceList = () => catalog.filter(p => !s.segment || p.group === s.segment).map(p => `• ${p.name} — ${p.price}`).join('\n');

    if (RE.price.test(msg) && !['name', 'contact', 'company'].includes(s.step)) {
      return res(t.allPrices(priceList()) + (s.segment === 'corporate' ? '\n\n' + t.corpNote : ''), s.step === 'who' ? t.quickP.slice(0, 0).concat([lang === 'ru' ? 'Для себя' : 'For myself', lang === 'ru' ? 'Для компании' : 'For a company']) : []);
    }
    if (RE.method.test(msg) && !['name', 'contact', 'company'].includes(s.step)) return res(t.method);

    if (s.step === 'name') { s.name = msg.slice(0, 60); s.step = 'contact'; return res(t.askContact(s.name)); }
    if (s.step === 'contact') {
      if (!validContact(msg)) return res(t.badContact);
      s.contact = msg.slice(0, 120);
      if (s.segment === 'corporate') { s.step = 'company'; return res(t.askCompany); }
      return finish();
    }
    if (s.step === 'company') { s.company = msg.slice(0, 160); return finish(); }
    if (s.step === 'done') return res(t.after);

    if (s.step === 'offer') {
      if (RE.yes.test(msg) || msg === t.yes) { s.step = 'name'; return res(t.askName); }
      if (msg === t.more) { s.step = 'need'; return res(s.segment === 'corporate' ? t.askNeedC : t.askNeedP, s.segment === 'corporate' ? t.quickC : t.quickP); }
    }

    s.notes.push(msg);
    if (!s.segment) {
      if (RE.corporate.test(msg)) s.segment = 'corporate';
      else if (RE.personal.test(msg)) s.segment = 'individual';
    }
    const prod = pickProduct(msg, s.segment);
    if (!s.segment && !prod) { s.step = 'who'; return res(t.askWho, [lang === 'ru' ? 'Для себя' : 'For myself', lang === 'ru' ? 'Для компании' : 'For a company']); }
    if (!s.segment) s.segment = ['team-audit', 'case-lab', 'corp-presence-strategy', 'behavioral-advisory'].includes(prod) ? 'corporate' : 'individual';
    if (!prod) { s.step = 'need'; return res(s.segment === 'corporate' ? t.askNeedC : t.askNeedP, s.segment === 'corporate' ? t.quickC : t.quickP); }
    s.product = prod; s.step = 'offer';
    const p = find(prod);
    return res([t.rec[prod], p ? t.price(p) : '', s.segment === 'corporate' ? t.corpNote : '', t.offer].filter(Boolean).join(' '), [t.yes, t.more]);

    function finish() {
      s.step = 'done';
      return res(opts.demo ? t.doneDemo(s.name) : t.done(s.name), [], {
        lead: { name: s.name, contact: s.contact, company: s.company || '', need: s.notes.join(' | ').slice(0, 800), product: s.product || 'undecided', segment: s.segment || 'individual' }
      });
    }
  }

  return { handle, validContact };
}));
