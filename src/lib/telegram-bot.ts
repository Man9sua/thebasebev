// Telegram bot @TheBaseBarBot: recipes by drink name, free samples, prices, where to buy.
// Pure logic only: an update comes in, a list of Bot API calls goes out. The webhook route
// sends them; the tests read them. Sample requests travel the lead pipeline (LEAD_API_URL -> Odoo).
import { RECIPE_FILES } from "./recipe-files";
import { SITE_FACTS } from "@/content/site-facts";
import { SITE_ORIGIN, publicPath } from "./site-paths";
import { defaultFormName } from "./lead-forms";

type Ingredient = { name: string; amount: number | string; unit: string };
export type BotRecipe = {
  slug: string; title: string; intro: string; image: string; line: string;
  cup_ml: number | null; temperature: string; prep_time_min: number;
  ingredients: Ingredient[]; sub_recipe: { title: string; ingredients: Ingredient[] } | null;
  steps: string[]; tags: string[]; published_at: string;
};

export const BOT_RECIPES = (RECIPE_FILES as BotRecipe[]).slice().sort((a, b) => a.published_at.localeCompare(b.published_at) || a.slug.localeCompare(b.slug));

type Lang = "ru" | "en";
const RU_LANGS = new Set(["ru", "kk", "ky", "uz", "tg", "az", "tk", "mn", "be", "uk"]);
export const botLang = (code?: string): Lang => (code && RU_LANGS.has(code.slice(0, 2).toLowerCase()) ? "ru" : "en");

const url = (path: string) => `${SITE_ORIGIN}${publicPath(path)}`;
const utm = (path: string, content: string) => `${url(path)}?utm_source=telegram&utm_medium=bot&utm_campaign=bar_bot&utm_content=${content}`;

const T = {
  ru: {
    hello: "Это бот The Base, фабрики ингредиентов для напитков в ОАЭ.\n\nНапишите название напитка, например «матча», «раф», «карак» или «лимонад», и я пришлю техкарту в граммах.\n\nИли выберите кнопку ниже.",
    recipes: "Рецепты", samples: "Бесплатные образцы", prices: "Цены", where: "Где купить", site: "Сайт",
    list: "Рецепты, которые есть сейчас. Нажмите на напиток:",
    notFound: "Такой техкарты пока нет. Попробуйте: матча, раф, карак, шоколад, лимонад, ходжича, убе. Все рецепты на сайте:",
    samplesAsk: "Бесплатные образцы. Ответьте на это сообщение одним текстом:\n\n- название кафе и город\n- email\n- телефон или WhatsApp\n- какие линейки интересны\n\nМенеджер свяжется в течение рабочего дня.",
    noEmail: "Не вижу email в сообщении. Ответьте ещё раз, добавив email: без него менеджер не сможет отправить предложение.",
    sent: "Спасибо, заявка у менеджера. Ответим в течение рабочего дня.",
    failed: "Не получилось отправить заявку, извините. Напишите нам в WhatsApp, это быстрее:",
    pricesText: "Прайс‑лист для кафе в ОАЭ, цены за пачку без НДС:",
    whereText: "Доставка по ОАЭ на следующий день, бесплатно от AED 200.\n\nДистрибьюторы в 17 странах. Найдите свою страну:",
    exportLine: "Экспорт и другие страны, WhatsApp:", uaeLine: "ОАЭ, WhatsApp:",
    full: "Полный рецепт:", more: "Ещё рецепты",
  },
  en: {
    hello: "This is The Base bot, a drink ingredients factory in the UAE.\n\nType a drink name, for example matcha, raf, karak or lemonade, and I will send the recipe in grams.\n\nOr pick a button below.",
    recipes: "Recipes", samples: "Free samples", prices: "Prices", where: "Where to buy", site: "Website",
    list: "Recipes we have now. Tap a drink:",
    notFound: "No recipe for that yet. Try: matcha, raf, karak, chocolate, lemonade, hojicha, ube. All recipes:",
    samplesAsk: "Free samples. Reply to this message in one text:\n\n- café name and city\n- email\n- phone or WhatsApp\n- which lines you are interested in\n\nA manager will contact you within one working day.",
    noEmail: "I cannot see an email in your message. Reply again with your email: the manager needs it to send the offer.",
    sent: "Thank you, your request is with a manager. We reply within one working day.",
    failed: "Sorry, the request did not go through. Message us on WhatsApp, it is faster:",
    pricesText: "Price list for cafés in the UAE, prices per pack ex VAT:",
    whereText: "UAE delivery next day, free from AED 200.\n\nDistributors in 17 countries. Find your country:",
    exportLine: "Export and other countries, WhatsApp:", uaeLine: "UAE, WhatsApp:",
    full: "Full recipe:", more: "More recipes",
  },
} as const;

// The first line of the samples prompt marks a reply as a sample request; Telegram keeps the quoted text.
const SAMPLE_MARKERS = [T.ru.samplesAsk.split(".")[0], T.en.samplesAsk.split(".")[0]];

// Russian and local words a barista types, mapped to words in our English recipe titles.
const SYNONYMS: Record<string, string> = {
  матча: "matcha", матчу: "matcha", маття: "matcha", раф: "raf", карак: "karak", масала: "masala", чай: "chai",
  шоколад: "chocolate", какао: "chocolate", горячий: "hot", лимонад: "lemonade", мохито: "mojito", личи: "lychee",
  ходжича: "hojicha", ходжичу: "hojicha", убе: "ube", шафран: "saffron", персик: "peach", манго: "mango",
  банан: "banana", карамель: "caramel", пена: "foam", фоам: "foam", чизкейк: "cheesecake", сыр: "cheese",
  холодный: "iced", айс: "iced", имбирь: "ginger", розовый: "pink", драгон: "dragon", питахайя: "dragon",
  эспрессо: "espresso", кофе: "espresso", монблан: "mont", ваниль: "vanilla", лаванда: "lavender",
};

const words = (text: string) => text.toLowerCase().replace(/ё/g, "е").split(/[^a-zа-я0-9]+/i).filter((w) => w.length > 1)
  .map((w) => SYNONYMS[w] ?? Object.entries(SYNONYMS).find(([ru]) => w.startsWith(ru))?.[1] ?? w);

/** Best matches for what the person typed, most matched words first. */
export function searchRecipes(query: string, limit = 5): BotRecipe[] {
  const wanted = words(query);
  if (!wanted.length) return [];
  return BOT_RECIPES.map((recipe) => {
    const hay = [recipe.title, recipe.line, recipe.tags.join(" "), recipe.ingredients.map((i) => i.name).join(" ")].join(" ").toLowerCase();
    const title = recipe.title.toLowerCase();
    const score = wanted.reduce((sum, w) => sum + (title.includes(w) ? 3 : hay.includes(w) ? 1 : 0), 0);
    return { recipe, score };
  }).filter((hit) => hit.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map((hit) => hit.recipe);
}

const line = (i: Ingredient) => `- ${i.name} ${i.amount} ${i.unit}`.trim();
const TEMP: Record<string, Record<Lang, string>> = { hot: { ru: "горячий", en: "hot" }, cold: { ru: "холодный", en: "cold" }, blended: { ru: "фрапе", en: "blended" } };

/** Plain text recipe card: name, cup and time, ingredients "- Name 25 g", sub-recipe, steps, link. */
export function recipeCard(recipe: BotRecipe, lang: Lang, content = "bot") {
  const meta = [recipe.cup_ml ? `${recipe.cup_ml} ml` : "", TEMP[recipe.temperature]?.[lang] ?? "", `${recipe.prep_time_min} min`].filter(Boolean).join(", ");
  const parts = [recipe.title, meta, "", ...recipe.ingredients.map(line)];
  if (recipe.sub_recipe) parts.push("", recipe.sub_recipe.title, ...recipe.sub_recipe.ingredients.map(line));
  parts.push("", ...recipe.steps.map((step, n) => `${n + 1}. ${step}`), "", `${T[lang].full} ${utm(`/recipes/${recipe.slug}`, content)}`);
  return parts.join("\n").slice(0, 1024);
}

export type BotCall = { method: string; body: Record<string, unknown> };
type Button = { text: string; callback_data?: string; url?: string };
const keyboard = (rows: Button[][]) => ({ inline_keyboard: rows });

function menu(lang: Lang) {
  const t = T[lang];
  return keyboard([
    [{ text: t.recipes, callback_data: "recipes" }, { text: t.samples, callback_data: "samples" }],
    [{ text: t.prices, callback_data: "prices" }, { text: t.where, callback_data: "where" }],
    [{ text: t.site, url: utm("/", "menu") }],
  ]);
}

const message = (chat: number, text: string, extra: Record<string, unknown> = {}): BotCall =>
  ({ method: "sendMessage", body: { chat_id: chat, text, disable_web_page_preview: true, ...extra } });

function recipeReply(chat: number, recipe: BotRecipe, lang: Lang): BotCall {
  return { method: "sendPhoto", body: { chat_id: chat, photo: `${SITE_ORIGIN}${recipe.image}`, caption: recipeCard(recipe, lang),
    reply_markup: keyboard([[{ text: T[lang].more, callback_data: "recipes" }, { text: T[lang].samples, callback_data: "samples" }]]) } };
}

function recipeList(chat: number, lang: Lang): BotCall {
  const rows = BOT_RECIPES.slice(-20).reverse().map((recipe) => [{ text: recipe.title, callback_data: `r:${recipe.slug}`.slice(0, 64) }]);
  return message(chat, T[lang].list, { reply_markup: keyboard(rows) });
}

function action(chat: number, data: string, lang: Lang): BotCall[] {
  const t = T[lang];
  if (data === "recipes") return [recipeList(chat, lang)];
  if (data === "samples") return [message(chat, t.samplesAsk, { reply_markup: { force_reply: true, input_field_placeholder: "Café, city, email, phone" } })];
  if (data === "prices") return [message(chat, `${t.pricesText}\n${utm("/prices", "prices")}`)];
  if (data === "where") return [message(chat, `${t.whereText}\n${utm("/find-your-distributor", "where")}\n\n${t.uaeLine} ${SITE_FACTS.whatsapp.href}\n${t.exportLine} ${SITE_FACTS.exportWhatsapp.href}`)];
  if (data.startsWith("r:")) {
    const recipe = BOT_RECIPES.find((r) => r.slug.startsWith(data.slice(2)));
    if (recipe) return [recipeReply(chat, recipe, lang)];
  }
  return [message(chat, t.hello, { reply_markup: menu(lang) })];
}

type TgUser = { first_name?: string; last_name?: string; username?: string; language_code?: string };
type TgMessage = { chat: { id: number; type?: string }; from?: TgUser; text?: string; reply_to_message?: { text?: string } };
export type TgUpdate = { message?: TgMessage; callback_query?: { id: string; data?: string; from: TgUser; message?: { chat: { id: number } } } };

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE = /\+?\d[\d\s()-]{7,}\d/;

/** The lead the pipeline expects, built from a reply to the samples prompt. */
export function sampleLead(text: string, from: TgUser | undefined, now = new Date()) {
  const email = text.match(EMAIL)?.[0];
  if (!email) return null;
  const name = [from?.first_name, from?.last_name].filter(Boolean).join(" ").trim() || from?.username || "Telegram user";
  const page = `${SITE_ORIGIN}/telegram`;
  return {
    formType: "sample", formName: defaultFormName("sample"), name, email,
    phone: text.match(PHONE)?.[0]?.trim(), product: "Free samples (Telegram bot)",
    message: [text.trim(), from?.username ? `Telegram: @${from.username}` : "Telegram: no username"].join("\n\n").slice(0, 4000),
    landingPage: page, submissionPage: page, referrer: "", utm_source: "telegram", utm_medium: "bot", utm_campaign: "bar_bot",
    clientTimestamp: now.toISOString(), consent: true,
  };
}

export type SampleLead = NonNullable<ReturnType<typeof sampleLead>>;
type Deps = { deliverLead(lead: SampleLead): Promise<boolean> };

/** One Telegram update in, the Bot API calls to answer it out. Groups and channels are ignored. */
export async function handleUpdate(update: TgUpdate, deps: Deps): Promise<BotCall[]> {
  const query = update.callback_query;
  if (query) {
    const chat = query.message?.chat.id;
    const calls: BotCall[] = [{ method: "answerCallbackQuery", body: { callback_query_id: query.id } }];
    return chat ? [...calls, ...action(chat, query.data ?? "", botLang(query.from.language_code))] : calls;
  }
  const msg = update.message;
  if (!msg?.text || (msg.chat.type && msg.chat.type !== "private")) return [];
  const chat = msg.chat.id;
  const lang = botLang(msg.from?.language_code);
  const text = msg.text.trim();
  const t = T[lang];

  const quoted = msg.reply_to_message?.text ?? "";
  if (SAMPLE_MARKERS.some((marker) => quoted.startsWith(marker))) {
    const lead = sampleLead(text, msg.from);
    if (!lead) return [message(chat, t.noEmail, { reply_markup: { force_reply: true } })];
    const ok = await deps.deliverLead(lead).catch(() => false);
    return ok
      ? [message(chat, t.sent, { reply_markup: menu(lang) })]
      : [message(chat, `${t.failed}\n${t.uaeLine} ${SITE_FACTS.whatsapp.href}\n${t.exportLine} ${SITE_FACTS.exportWhatsapp.href}`)];
  }

  const command = text.split(/[\s@]/)[0].toLowerCase();
  if (command === "/start" || command === "/menu" || command === "/help") return [message(chat, t.hello, { reply_markup: menu(lang) })];
  if (command === "/recipes") return [recipeList(chat, lang)];
  if (command === "/samples") return action(chat, "samples", lang);
  if (command === "/prices") return action(chat, "prices", lang);
  if (command === "/where") return action(chat, "where", lang);

  const hits = searchRecipes(text);
  if (hits.length === 1) return [recipeReply(chat, hits[0], lang)];
  if (hits.length > 1) {
    return [recipeReply(chat, hits[0], lang), message(chat, t.list, { reply_markup: keyboard(hits.slice(1).map((r) => [{ text: r.title, callback_data: `r:${r.slug}`.slice(0, 64) }])) })];
  }
  return [message(chat, `${t.notFound}\n${utm("/recipes", "not_found")}`, { reply_markup: menu(lang) })];
}

/** Recipe of the day for the channel: walks the list one recipe a day, then starts again. */
export function dailyPost(channel: string, now = new Date()): BotCall {
  const day = Math.floor(now.getTime() / 86_400_000);
  const recipe = BOT_RECIPES[day % BOT_RECIPES.length];
  return { method: "sendPhoto", body: { chat_id: channel, photo: `${SITE_ORIGIN}${recipe.image}`, caption: recipeCard(recipe, "en", "channel"),
    reply_markup: keyboard([[{ text: "Free samples", url: utm("/request-samples", "channel") }]]) } };
}

/** Sends calls to the Bot API in order. Returns false if any failed. */
export async function sendCalls(token: string, calls: BotCall[]) {
  let ok = true;
  for (const call of calls) {
    const response = await fetch(`https://api.telegram.org/bot${token}/${call.method}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(call.body), signal: AbortSignal.timeout(10_000),
    }).catch(() => null);
    if (!response?.ok) {
      ok = false;
      console.warn(JSON.stringify({ scope: "telegram", method: call.method, status: response?.status ?? null }));
    }
  }
  return ok;
}
