import assert from "node:assert/strict";
import test from "node:test";
import { BOT_RECIPES, botLang, dailyPost, handleUpdate, recipeCard, sampleLead, searchRecipes } from "../src/lib/telegram-bot";
import { validateLeadPayload } from "../src/lib/leads";

const none = { deliverLead: async () => true };
const msg = (text: string, extra: Record<string, unknown> = {}) => ({ message: { chat: { id: 7, type: "private" }, from: { first_name: "Aida", language_code: "ru", username: "aida" }, text, ...extra } });

test("russian words find our english recipes", () => {
  assert.ok(searchRecipes("матча").some((r) => r.title.toLowerCase().includes("matcha")));
  assert.ok(searchRecipes("карак").some((r) => r.title.toLowerCase().includes("karak")));
  assert.equal(searchRecipes("привет").length, 0);
  assert.equal(botLang("kk"), "ru");
  assert.equal(botLang("en-US"), "en");
});

test("recipe card: hyphen lines, steps, link, fits a photo caption", () => {
  for (const recipe of BOT_RECIPES) {
    const card = recipeCard(recipe, "ru");
    assert.ok(card.length <= 1024);
    assert.match(card, /\n- /);
    assert.doesNotMatch(card, /\*/);
  }
  assert.match(recipeCard(BOT_RECIPES[0], "en"), /utm_source=telegram/);
});

test("start shows the menu, a drink name sends the recipe photo", async () => {
  const [start] = await handleUpdate(msg("/start"), none);
  assert.equal(start.method, "sendMessage");
  assert.ok(start.body.reply_markup);
  const [recipe] = await handleUpdate(msg("матча"), none);
  assert.equal(recipe.method, "sendPhoto");
  assert.match(String(recipe.body.photo), /^https:\/\/thebasebev\.com\/images\//);
});

test("group messages are ignored", async () => {
  assert.deepEqual(await handleUpdate({ message: { chat: { id: 1, type: "group" }, text: "матча" } }, none), []);
});

test("a sample reply becomes a valid lead; no email asks again; failed delivery is not reported as sent", async () => {
  const lead = sampleLead("Cafe Lume, Almaty, aida@lume.kz, +7 701 123 4567, matcha", { first_name: "Aida", username: "aida" });
  assert.ok(lead);
  assert.equal(validateLeadPayload(lead).ok, true);
  assert.equal(lead.phone, "+7 701 123 4567");
  const reply = { reply_to_message: { text: "Бесплатные образцы. Ответьте на это сообщение" } };
  let delivered = 0;
  const ok = await handleUpdate(msg("Cafe Lume aida@lume.kz", reply), { deliverLead: async () => (delivered++, true) });
  assert.equal(delivered, 1);
  assert.match(String(ok[0].body.text), /Спасибо/);
  const noEmail = await handleUpdate(msg("Cafe Lume", reply), none);
  assert.match(String(noEmail[0].body.text), /email/);
  const failed = await handleUpdate(msg("x@y.com", reply), { deliverLead: async () => { throw new Error("down"); } });
  assert.doesNotMatch(String(failed[0].body.text), /Спасибо/);
  assert.match(String(failed[0].body.text), /wa\.me/);
});

test("the channel gets a different recipe each day", () => {
  const a = dailyPost("@thebase", new Date("2027-01-01T06:00:00Z"));
  const b = dailyPost("@thebase", new Date("2027-01-02T06:00:00Z"));
  assert.notEqual(a.body.photo, b.body.photo);
  assert.equal(a.body.chat_id, "@thebase");
});
