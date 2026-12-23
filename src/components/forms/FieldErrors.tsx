"use client";

import { useEffect } from "react";

// Every site form: when a submit is blocked, each required field that is empty or wrong
// gets a 13 px red line under it, and the page scrolls to the first one. Replaces the
// browser's one-at-a-time tooltip; how and where forms submit is unchanged.
const CLASS = "ds-field-error";

// An empty contact form said "Please fill in this field." five times over, which
// tells a screen reader nothing about which field it is on. The label is already
// the field's name in the visitor's own words, so the message borrows it.
function fieldName(field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): string | null {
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
  return name && name.length <= 30 ? name.toLowerCase() : null;
}

function missingMessage(field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) {
  const name = fieldName(field);
  if (!name) return "Please fill in this field.";
  if (field instanceof HTMLSelectElement) return `Choose ${name}.`;
  return `Enter your ${name}.`;
}

function message(field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) {
  const v = field.validity;
  if (field instanceof HTMLInputElement && field.type === "checkbox") return "Please tick this box to continue.";
  if (v.valueMissing) return missingMessage(field);
  if (v.typeMismatch && field.type === "email") return "Enter a valid email address.";
  if (v.patternMismatch || v.typeMismatch) return "Please check the format.";
  if (v.tooShort) return "This is too short.";
  return field.validationMessage || "Please check this field.";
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

export function FieldErrors() {
  useEffect(() => {
    let first: HTMLElement | null = null;
    let scheduled = false;
    const onInvalid = (event: Event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) return;
      event.preventDefault();
      field.setAttribute("aria-invalid", "true");
      const note = noteFor(field, true);
      if (note) note.textContent = message(field);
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
      if (field.getAttribute("aria-invalid") !== "true" || !field.checkValidity()) return;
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
  }, []);
  return null;
}
