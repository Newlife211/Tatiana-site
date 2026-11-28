'use strict';
// Telegram Bot API helpers: lead notifications to Tatiana's group + channel posting.
const fs = require('fs');

const API = token => `https://api.telegram.org/bot${token}`;

function escHtml(s) { return String(s == null ? '' : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }

async function call(token, method, payload, isForm) {
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN is not set');
  const res = await fetch(`${API(token)}/${method}`, isForm
    ? { method: 'POST', body: payload }
    : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const json = await res.json().catch(() => ({}));
  if (!json.ok) throw new Error(`Telegram ${method}: ${json.description || res.status}`);
  return json.result;
}

function sendMessage(token, chatId, html, extra = {}) {
  return call(token, 'sendMessage', Object.assign({ chat_id: chatId, text: html.slice(0, 4096), parse_mode: 'HTML', disable_web_page_preview: true }, extra));
}

// Photo can be a public URL or a local file path.
async function sendPhoto(token, chatId, photo, captionHtml) {
  const caption = (captionHtml || '').slice(0, 1024);
  if (/^https?:/.test(photo)) return call(token, 'sendPhoto', { chat_id: chatId, photo, caption, parse_mode: 'HTML' });
  const fd = new FormData();
  fd.append('chat_id', String(chatId));
  fd.append('caption', caption);
  fd.append('parse_mode', 'HTML');
  fd.append('photo', new Blob([fs.readFileSync(photo)]), 'photo.jpg');
  return call(token, 'sendPhoto', fd, true);
}

const TYPE_LABEL = { individual: '👤 Запрос: индивидуальная работа', order: '🛒 Запрос на программу', chat: '🤖 Запрос через BIS Assistant', corporate: '🏢 Запрос корпоративного предложения', speaker: '🎤 Приглашение выступить' };

function formatLead(lead, productName) {
  const lines = [
    `<b>${TYPE_LABEL[lead.type] || '📩 Новая заявка'}</b>`,
    '',
    lead.name && `👤 <b>Имя:</b> ${escHtml(lead.name)}`,
    lead.contact && `📞 <b>Контакт:</b> ${escHtml(lead.contact)}`,
    lead.company && `🏢 <b>Компания:</b> ${escHtml(lead.company)}`,
    lead.position && `💼 <b>Должность:</b> ${escHtml(lead.position)}`,
    lead.team && `👥 <b>Команда:</b> ${escHtml(lead.team)}`,
    lead.event && `🎤 <b>Мероприятие:</b> ${escHtml(lead.event)}`,
    lead.audience && `🧑‍🤝‍🧑 <b>Аудитория:</b> ${escHtml(lead.audience)}`,
    (productName || lead.product) && `🎯 <b>Услуга:</b> ${escHtml(productName || lead.product)}`,
    lead.format && `💻 <b>Формат:</b> ${escHtml(lead.format)}`,
    (lead.date || lead.time) && `🗓 <b>Удобное время:</b> ${escHtml(lead.date || lead.time)}`,
    lead.need && `💬 <b>Запрос:</b> ${escHtml(lead.need)}`,
    lead.message && `💬 <b>Сообщение:</b> ${escHtml(lead.message)}`,
    lead.summary && `🧠 <b>Резюме ИИ:</b> ${escHtml(lead.summary)}`,
    '',
    `🌐 ${lead.lang === 'en' ? 'EN' : 'RU'} · ${escHtml(lead.page || '')}`,
    lead.utm && Object.keys(lead.utm).length && `📈 ${escHtml(Object.entries(lead.utm).map(([k, v]) => `${k}=${v}`).join(' '))}`,
    `🕒 ${new Date(lead.createdAt || Date.now()).toLocaleString('ru-RU', { timeZone: process.env.TZ_DISPLAY || 'Europe/Vilnius' })}`,
    `#lead #${lead.type || 'site'}`
  ];
  return lines.filter(x => x !== false && x != null && x !== 0 && x !== undefined).join('\n');
}

module.exports = { call, sendMessage, sendPhoto, formatLead, escHtml };
