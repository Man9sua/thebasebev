import assert from "node:assert/strict";
import test from "node:test";
import { isEmailAddress, isPhoneNumber } from "../src/lib/contact-format";
import { isEmail } from "../src/lib/checkout-form";
import { LEAD_MESSAGE_MAX, leadFormProblem } from "../src/lib/lead-form-check";
import { validateLeadPayload } from "../src/lib/leads";

// Found by testing on 25 Dec 2026. The checkout took "<a@b.com>" and "a@-b.com",
// which the payment provider refuses with a message the buyer never sees; a lead
// form took "name@company" past the browser and answered "Please check the
// required fields" with every required field filled.
test("an email address is one rule everywhere", () => {
  const good = ["sales@thebasebev.com", "a.b+tag@mail.co.uk", " ops@thebasebev.com ", "o'brien@cafe.ie", "owner@قهوة.com", "x@sub.domain.example", "n@xn--80ak6aa92e.com"];
  const bad = ["", "name@company", "<a@b.com>", "a@-b.com", "a@b-.com", "a@b..co", "a@b.", "a@.co", ".a@b.co", "a.@b.co", "a b@c.co", "a@b@c.co", "a@b.c", "a@b.1", "@b.co", `${"a".repeat(65)}@b.co`, `a@${"b".repeat(64)}.co`, "a@b,co", "a@b.co;"];
  for (const value of good) {
    assert.equal(isEmailAddress(value), true, value);
    assert.equal(isEmail(value), true, `checkout: ${value}`);
  }
  for (const value of bad) {
    assert.equal(isEmailAddress(value), false, value);
    assert.equal(isEmail(value), false, `checkout: ${value}`);
  }
});

test("the server agrees with the form about an email", () => {
  const lead = { name: "QA", formType: "contact", landingPage: "https://thebasebev.com/ae", submissionPage: "https://thebasebev.com/ae/contacts", clientTimestamp: "2026-12-25T10:00:00.000Z" };
  assert.equal(validateLeadPayload({ ...lead, email: "qa@example.com" }).ok, true);
  for (const email of ["name@company", "<a@b.com>", "a@-b.com"]) {
    const result = validateLeadPayload({ ...lead, email });
    assert.equal(result.ok, false, email);
    assert.deepEqual(result.ok ? [] : result.issues.map((issue) => issue.field), ["email"]);
  }
});

test("a phone number is digits and the usual separators, 7 to 15 digits", () => {
  for (const value of ["+971 50 123 4567", "0501234567", "+1 (415) 555-0100", "00971501234567", "+971.50.123.4567", "٠٥٠١٢٣٤٥٦٧"]) assert.equal(isPhoneNumber(value), true, value);
  for (const value of ["abc", "", "12345", "+971 50 123 4567 ext 2", "call me", "+9715012345678901", "++971501234567", "050-123-4567x"]) assert.equal(isPhoneNumber(value), false, value);
});

test("a lead form says what is wrong, in the order a person fills it", () => {
  assert.equal(leadFormProblem({ name: "QA", email: "qa@example.com", phone: "+971 50 123 4567", message: "Hello" }), null);
  assert.equal(leadFormProblem({ name: "QA", email: "qa@example.com" }), null, "A form without a phone field is fine");
  assert.deepEqual(leadFormProblem({ email: "name@company", phone: "abc" }), { field: "email", message: "Please check the email address. It needs the full domain, for example name@cafe.com." });
  assert.equal(leadFormProblem({ email: "qa@example.com", phone: "abc" })?.field, "phone");
  assert.equal(leadFormProblem({ email: "qa@example.com", phone: "1".repeat(41) })?.field, "phone");
  assert.equal(leadFormProblem({ email: "qa@example.com", company: "c".repeat(256) })?.message, "The company name is too long. Please shorten it to 255 characters.");
  assert.equal(leadFormProblem({ email: "qa@example.com", message: "x".repeat(LEAD_MESSAGE_MAX) }), null);
  assert.equal(leadFormProblem({ email: "qa@example.com", message: "x".repeat(LEAD_MESSAGE_MAX + 1) })?.message, "Your message is too long. Please shorten it to 4,000 characters.");
});
