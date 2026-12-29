import assert from "node:assert/strict";
import test from "node:test";
import { reminderEmail } from "../src/lib/reorder-reminder";

test("the reorder email lists the last order and links to the same basket", () => {
  const mail = reminderEmail("Sara Ali", [{ slug: "milkshake", flavor: "Banana", quantity: 4, name: "Milkshake Banana" }], "https://thebasebev.com/api/email/stop?e=x&s=y");
  assert.match(mail.text, /Hi Sara,/);
  assert.match(mail.text, /Milkshake Banana × 4/);
  assert.match(mail.html, /\/ae\/quick-order\?order=/);
  assert.match(mail.html, /Do not send me these emails/);
});
