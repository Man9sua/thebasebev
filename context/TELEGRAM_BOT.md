# Telegram bot and channel

Webhook: `POST /api/telegram` (`src/app/api/telegram/route.ts`), logic in `src/lib/telegram-bot.ts`.

What it does:
- `/start` menu: Recipes, Free samples, Prices, Where to buy, Website. Russian for ru/kk/ky/uz and other CIS language codes, English otherwise.
- A drink name (Russian or English) returns the recipe photo with a card in grams, built from `content/recipes/*.json`.
- Free samples: the bot asks for café, city, email and phone in one reply. The reply goes through `deliverServerLead` (same Tilda mapping, `LEAD_API_URL`, Odoo) as form type `sample`, `utm_source=telegram`. If delivery fails the bot says so and gives WhatsApp numbers; it never says "sent" on a failure.
- Daily cron (06:00 UTC, production): recipe of the day in the channel, one recipe a day in turn.

Secrets (Cloudflare, production Worker, never committed):
- `TELEGRAM_BOT_TOKEN` from @BotFather
- `TELEGRAM_WEBHOOK_SECRET` any random string, 20+ letters and digits
- `TELEGRAM_CHANNEL_ID` optional, `@channel_name`; the bot must be an admin of the channel

After the secrets are set and the deploy is live, open `https://thebasebev.com/api/telegram/setup` once: it points the bot at the webhook and sets the command menu.
