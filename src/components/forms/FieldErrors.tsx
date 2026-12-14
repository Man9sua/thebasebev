"use client";

import { useEffect } from "react";

// Every site form: when a submit is blocked, each required field that is empty or wrong
// gets a 13 px red line under it, and the page scrolls to the first one. Replaces the
// browser's one-at-a-time tooltip; how and where forms submit is unchanged.
const CLASS = "ds-field-error";

function message(field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) {
  const v = field.validity;
  if (field instanceof HTMLInputElement && field.type === "checkbox") return "Please tick this box to continue.";
  if (v.valueMissing) return "Please fill in this field.";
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
