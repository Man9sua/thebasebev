// One rule for an email address and a phone number, in every form and on the
// server behind it. Three different patterns used to disagree: the checkout
// accepted "<a@b.com>" that the payment provider then refused, and a lead form
// let "name@company" through the browser and failed without saying why.

const LOCAL = /^[\p{L}\p{N}!#$%&'*+/=?^_`{|}~-]+(?:\.[\p{L}\p{N}!#$%&'*+/=?^_`{|}~-]+)*$/u;
const LABEL = /^[\p{L}\p{N}](?:[\p{L}\p{N}-]{0,61}[\p{L}\p{N}])?$/u;
const TOP_LEVEL = /^(?:\p{L}{2,}|xn--[a-z0-9-]{2,})$/iu;

export const EMAIL_MAX_LENGTH = 254;

/** name@domain.tld: one @, a dot in the domain, nothing but letters, digits and hyphens around the dots. */
export function isEmailAddress(value: string): boolean {
  const text = value.trim();
  if (!text || text.length > EMAIL_MAX_LENGTH) return false;
  const at = text.lastIndexOf("@");
  if (at < 1 || text.indexOf("@") !== at) return false;
  const local = text.slice(0, at);
  const labels = text.slice(at + 1).split(".");
  return local.length <= 64 && LOCAL.test(local)
    && labels.length >= 2 && labels.every((label) => LABEL.test(label)) && TOP_LEVEL.test(labels[labels.length - 1]);
}

const PHONE_CHARACTERS = /^\+?[\d\s().-]+$/;

/** A number somebody can be called on: 7 to 15 digits, with only the usual separators. */
export function isPhoneNumber(value: string): boolean {
  const text = value.trim().replace(/[\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]/g, "0");
  if (!PHONE_CHARACTERS.test(text)) return false;
  const digits = text.replace(/\D/g, "").length;
  return digits >= 7 && digits <= 15;
}
