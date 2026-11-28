# Tatiana Kiriyanova — Behavioral Intelligence System (сайт)

Двуязычный (RU/EN) продающий сайт эксперта по кинетике с ИИ-консультантом, онлайн-заказом, отправкой заявок в Telegram, админ-панелью и автопостингом в соцсети.

**Без зависимостей:** нужен только Node.js 18+ (`npm install` не требуется).

## Быстрый старт

```bash
cp .env.example .env      # заполните ADMIN_PASSWORD, TELEGRAM_*, ключ ИИ
node server.js            # или: npm start
```

- Сайт: http://localhost:3000/ru/ и /en/
- Админка: http://localhost:3000/admin/
- Проверка: `npm test` (смоук-тест всех API)
- Статическое превью без сервера: `npm run build:static` → папка `dist/`

## Что внутри

| Путь | Назначение |
| --- | --- |
| `server.js` | HTTP-сервер: страницы, API заявок и чата, админ-API, sitemap/robots |
| `lib/render.js` | Серверный рендеринг страниц (SEO, schema.org, hreflang) |
| `lib/ai.js` | ИИ-консультант: промпт из контента сайта, Claude / OpenAI, захват заявки |
| `lib/social.js` | Автопостинг: Telegram, VK, Facebook, Instagram, LinkedIn + планировщик |
| `lib/telegram.js` | Отправка заявок в Telegram-группу |
| `public/js/bot-engine.js` | Сценарный консультант (работает без ключа ИИ и в превью) |
| `admin/` | Админ-панель (заявки, контент, цены, медиа, автопостинг, бот) |
| `data/content.json` | Весь контент сайта (создаётся из `content.seed.json` при первом запуске) |
| `data/leads.json`, `data/posts.json` | Заявки и очередь постов |

## Настройка Telegram (заявки)

1. @BotFather → `/newbot` → токен в `TELEGRAM_BOT_TOKEN`.
2. Добавьте бота в группу Татьяны, отправьте в группе сообщение.
3. Откройте `https://api.telegram.org/bot<TOKEN>/getUpdates`, найдите `"chat":{"id":-100…}` → `TELEGRAM_LEADS_CHAT_ID`.
4. В админке → «Обзор» → «Отправить тестовую заявку».

Каждая заявка (форма, онлайн-заказ, запись через бота) приходит карточкой: имя, контакт, услуга, время, сообщение, UTM, а для бота — резюме ИИ и диалог.

## ИИ-консультант

- `AI_PROVIDER=anthropic` + `ANTHROPIC_API_KEY` (рекомендуется) или `AI_PROVIDER=openai` + `OPENAI_API_KEY` (+ `OPENAI_BASE_URL` для OpenRouter и др.).
- Бот знает программы, цены, FAQ и биографию из `content.json` — правки в админке сразу попадают в его знания.
- Без ключа или при ошибке API автоматически включается сценарный режим — заявки всё равно собираются.

## Автопостинг

| Сеть | Переменные | Примечание |
| --- | --- | --- |
| Telegram-канал | `TELEGRAM_CHANNEL_ID` | бот — администратор канала |
| ВКонтакте | `VK_TOKEN`, `VK_GROUP_ID` | ключ сообщества с правами wall, photos |
| Facebook | `FB_PAGE_ID`, `FB_PAGE_TOKEN` | долгоживущий Page Access Token |
| Instagram | `IG_USER_ID`, `FB_PAGE_TOKEN` | бизнес-аккаунт, связанный со страницей FB; нужна картинка и `SITE_URL` |
| LinkedIn | `LINKEDIN_TOKEN`, `LINKEDIN_AUTHOR_URN` | `urn:li:person:…` или `urn:li:organization:…` |

Планировщик проверяет очередь каждую минуту; поддерживается повтор (день/неделя/месяц), отдельный текст для каждой сети и генерация текста ИИ. Отчёт о публикации приходит в Telegram-группу.

## Деплой

**VPS + PM2:** `npm i -g pm2 && pm2 start server.js --name kiryanova && pm2 save`, nginx — `deploy/nginx.conf`, SSL — `certbot --nginx`.

**Docker:** `docker compose up -d` (данные и загрузки сохраняются в томах).

Резервные копии: папки `data/` и `public/uploads/`. Перед каждым сохранением контента сервер кладёт копию в `data/backups/` (последние 30).

## SEO-чек-лист после запуска

1. `SITE_URL` в `.env` = боевой домен (влияет на canonical, sitemap, OG).
2. Google Search Console и Яндекс.Вебмастер → подтверждение через `GOOGLE_VERIFY` / `YANDEX_VERIFY` → отправить `/sitemap.xml`.
3. `GA_ID` / `YM_ID` — аналитика; цели `lead`, `chat_open`, `order_open` отправляются автоматически.
4. Google Business Profile (Вильнюс) со ссылкой на сайт.
5. При включении аналитики добавьте баннер согласия на cookies (GDPR).
