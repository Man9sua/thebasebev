"use client";

import { useEffect } from "react";
import { FIELD_ERROR_TEXT } from "@/i18n/client-text";

// Every site form: when a submit is blocked, each required field that is empty or wrong
// gets a 13 px red line under it, and the page scrolls to the first one. Replaces the
// browser's one-at-a-time tooltip; how and where forms submit is unchanged.
const CLASS = "ds-field-error";
// Set on a field this component has marked, so it later clears only its own marks.
const MARKED = "data-field-error";

type FieldErrorText = typeof FIELD_ERROR_TEXT;

// An empty contact form said "Please fill in this field." five times over, which
// tells a screen reader nothing about which field it is on. The label is already
// the field's name in the visitor's own words, so the message borrows it.
function fieldName(field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, inEnterYour: boolean): string | null {
  const label = field.closest("label");
  const text = [...(label?.childNodes ?? [])]
    .filter((node) => !(node instanceof HTMLElement && (node.classList.contains(CLASS) || node.matches("input, select, textarea"))))
    .map((node) => node.textContent ?? "")
    .join(" ")
    .replace(/[*:•]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const name = text || field.getAttribute("placeholder") || "";
  // A long label is a sentence, not a name, and reads worse than the generic line.
  return name && name.length <= 30 ? asName(name, inEnterYour) : null;
}

// The label as it reads inside the message. In "Enter your …", "Your message" gave "Enter your your message.",
// and lower-casing the whole label gave "phone / whatsapp". Only the first letter drops to
// lower case, so WhatsApp and HACCP keep theirs; in English the slash reads as "or".
function asName(label: string, inEnterYour: boolean): string {
  const english = (document.documentElement.lang || "en").startsWith("en");
  const spoken = english ? label.replace(/\s*\/\s*/g, " or ") : label;
  const bare = english && inEnterYour ? spoken.replace(/^your\s+/i, "") : spoken;
  return /^[A-Z]{2}/.test(bare) ? bare : bare.charAt(0).toLowerCase() + bare.slice(1);
}

function missingMessage(field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, text: FieldErrorText) {
  const name = fieldName(field, !(field instanceof HTMLSelectElement));
  if (!name) return text.empty;
  if (field instanceof HTMLSelectElement) return text.choose.replace("{name}", name);
  return text.enter.replace("{name}", name);
}

function message(field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, text: FieldErrorText) {
  const v = field.validity;
  if (field instanceof HTMLInputElement && field.type === "checkbox") return text.tick;
  if (v.valueMissing) return missingMessage(field, text);
  if (v.typeMismatch && field.type === "email") return text.email;
  if (v.patternMismatch || v.typeMismatch) return text.format;
  if (v.tooShort) return text.short;
  return (text === FIELD_ERROR_TEXT && field.validationMessage) || text.other;
}

// The note goes inside the field's label, right under the input (checkboxes: after the label).
function noteFor(field: HTMLElement, create: boolean): HTMLElement | null {
  const label = field.closest("label");
  const checkbox = field instanceof HTMLInputElement && (field.type === "checkbox" || field.type === "radio");
  const host = label && !checkbox ? label : null;
  const existing = host ? host.querySelector<HTMLElement>(`:scope > .${CLASS}`) : (label ?? field).nextElementSibling;
  if (existing instanceof HTMLElement && existing.classList.contains(CLASS)) return existing;
  if (!create) return null;
  const note = document.createElement("span");
  note.className = CLASS;
  note.setAttribute("role", "alert");
  if (host) host.appendChild(note);
  else (label ?? field).insertAdjacentElement("afterend", note);
  return note;
}

export function FieldErrors({ text = FIELD_ERROR_TEXT }: { text?: FieldErrorText }) {
  useEffect(() => {
    let first: HTMLElement | null = null;
    let scheduled = false;
    const onInvalid = (event: Event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) return;
      event.preventDefault();
      field.setAttribute("aria-invalid", "true");
      field.setAttribute(MARKED, "");
      const note = noteFor(field, true);
      if (note) note.textContent = message(field, text);
      if (!first) first = field;
      if (!scheduled) {
        scheduled = true;
        queueMicrotask(() => {
          first?.scrollIntoView({ behavior: "smooth", block: "center" });
          first?.focus({ preventScroll: true });
          first = null;
          scheduled = false;
        });
      }
    };
    const onInput = (event: Event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) return;
      // Only a mark this component put there. The calculators and the checkout set
      // aria-invalid themselves, by their own rules: clearing theirs took the red
      // border off "12xy" on the second wrong keystroke, and React never put it back.
      if (!field.hasAttribute(MARKED) || !field.checkValidity()) return;
      field.removeAttribute(MARKED);
      field.removeAttribute("aria-invalid");
      noteFor(field, false)?.remove();
    };
    document.addEventListener("invalid", onInvalid, true);
    document.addEventListener("input", onInput, true);
    document.addEventListener("change", onInput, true);
    return () => {
      document.removeEventListener("invalid", onInvalid, true);
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("change", onInput, true);
    };
  }, [text]);
  return null;
}
