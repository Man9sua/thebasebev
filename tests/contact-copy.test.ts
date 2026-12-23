import assert from "node:assert/strict";
import test from "node:test";

import { canOrderOnline, contactLede } from "../src/lib/contact-copy";
import { marketContacts } from "../src/lib/market-contacts";
import { MARKETS } from "../src/lib/site-config";

const name = (code: string) => MARKETS.find((market) => market.code === code)?.name ?? code;
const lede = (code: string) => contactLede(code, marketContacts(code), name(code));

// The hour is a promise the UAE desk keeps. Promising it where we have not
// measured it is the kind of copy that turns into a complaint.
test("an hour is promised in the UAE and nowhere else", () => {
  assert.match(lede("AE"), /within an hour/);
  for (const code of ["KW", "QA", "GB", "KZ", "SA"]) {
    assert.doesNotMatch(lede(code), /within an hour/, `${code} promises an hour`);
  }
});

test("export markets are told who answers and when", () => {
  assert.match(lede("KW"), /export team/);
  assert.match(lede("KW"), /Monday to Saturday, 9:00 to 18:00 Dubai time/);
});

test("a distributor market names the company and its city, not our desk", () => {
  const saudi = lede("SA");
  assert.match(saudi, /Masdar Altawridat Almutanawia Company/);
  assert.match(saudi, /Riyadh/);
  assert.doesNotMatch(saudi, /export team/);
  assert.doesNotMatch(saudi, /WhatsApp or call/);
});

test("no market shows a Dubai number through the contact table unless it is ours", () => {
  const saudi = marketContacts("SA");
  assert.ok(saudi.company);
  assert.doesNotMatch(saudi.phone.e164, /^\+971/);
  assert.doesNotMatch(saudi.whatsapp.href, /971/);
});

test("paying online is offered only where checkout works", () => {
  assert.equal(canOrderOnline("AE"), true);
  for (const code of ["SA", "KW", "GB"]) assert.equal(canOrderOnline(code), false, code);
});
