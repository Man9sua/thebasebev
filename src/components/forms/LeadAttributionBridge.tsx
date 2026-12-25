"use client";

import { useEffect } from "react";
import { getFirstTouchAttribution } from "@/components/forms/first-touch";
import { FORMS_READY_FLAG } from "@/components/forms/form-guard";
import { countryCodeFromPath, countryPath } from "@/lib/country-paths";
import { asciiDigits } from "@/lib/digits";
import { isTimeout, LEAD_TIMEOUT_MS, timeoutSignal } from "@/lib/fetch-timeout";
import {
  LEGACY_FORM_NAMES,
  resolveLeadFormType,
} from "@/lib/lead-forms";
import {
  LEAD_HONEYPOT_FIELD,
  validateLeadPayload,
  type FirstTouchAttribution,
  type LeadPayload,
} from "@/lib/leads";
import {
  LEAD_FIELD_MAX,
  LEAD_NOTE_MAX,
  LEAD_PHONE_MAX,
  leadFormProblem,
  type LeadFormProblem,
} from "@/lib/lead-form-check";
import { trackLeadSuccess } from "@/lib/tracking";

const OWNED_TILDA_FORM_IDS = new Set([
  "form861442702",
  "form1855213141",
  "form1855223381",
  "form1855232921",
  "form909008440",
  "form860957415",
  "form861445930",
  "form861448872",
  "form861451973",
]);

const OWNED_TILDA_FORM_NAMES = new Set([
  "partner with us",
  "custom flavour",
  "custom flavor",
  "free sample",
  "custom flavor for your brand",
  "custom flavour for your brand",
  "join our team",
  "contact us",
]);

const COUNTRY_DIAL_CODES: Record<string, string> = {
  ae: "+971",
  ru: "+7",
  us: "+1",
  sa: "+966",
};

function getFormValue(formData: FormData, names: string[]): string | undefined {
  for (const name of names) {
    const value = formData
      .getAll(name)
      .find((candidate) => typeof candidate === "string" && candidate.trim());

    if (typeof value === "string") {
      return value.trim();
    }
  }

  return undefined;
}

function getFormName(form: HTMLFormElement, formData: FormData): string {
  return (
    getFormValue(formData, ["tildaspec-formname", "formName", "form_name"]) ??
    LEGACY_FORM_NAMES[form.id] ??
    "THE BASE lead form"
  );
}

function getConsent(form: HTMLFormElement): boolean | null {
  const checkbox = Array.from(
    form.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
  ).find((input) => {
    const identity = `${input.name} ${input.id}`.toLowerCase();
    return (
      identity.includes("политика") ||
      identity.includes("privacy") ||
      identity.includes("consent") ||
      identity.includes("agreement")
    );
  });

  return checkbox ? checkbox.checked : null;
}

const GENERIC_PROBLEM = "Please check the required fields";

// Where each problem is fixed, so the cursor lands in the field the message is about.
const PROBLEM_FIELDS: Record<LeadFormProblem["field"], string> = {
  name: 'input[name="name"], input[name="Name"]',
  email: 'input[name="email"], input[name="Email"]',
  phone: 'input[name="Phone"], input[name="phone"], input[name="tel"]',
  company: 'input[name="company"], input[name="Company"]',
  country: 'input[name="country"], input[name="Country"]',
  product: 'input[name="product"]',
  message: "textarea",
};

function buildLeadPayload(
  form: HTMLFormElement,
  attribution: FirstTouchAttribution,
): { payload: LeadPayload } | { problem: string; field?: LeadFormProblem["field"] } {
  const formData = new FormData(form);
  const phoneCountry = getFormValue(formData, [
    "country",
    "Country",
    "tildaspec-phone-part[]-iso",
  ]);
  const standalonePhone = getFormValue(formData, ["Phone", "phone", "tel"]);
  const phonePart = getFormValue(formData, ["tildaspec-phone-part[]"]);
  const normalizedCountry = phoneCountry?.toLowerCase();
  const typedPhone =
    standalonePhone ??
    (phonePart
      ? `${normalizedCountry ? COUNTRY_DIAL_CODES[normalizedCountry] ?? "" : ""}${phonePart}`
      : undefined);
  // ٠٥٠ and ０５０ are the same number; the sales team gets digits it can tap.
  const phone = typedPhone === undefined ? undefined : asciiDigits(typedPhone);

  const formName = getFormName(form, formData);
  const candidate = {
    name: getFormValue(formData, ["name", "Name", "Full Name"]),
    email: getFormValue(formData, ["email", "Email"]),
    phone,
    country: phoneCountry?.toUpperCase(),
    company: getFormValue(formData, ["company", "Company"]),
    product: getFormValue(formData, ["product", "product_name"]),
    message: getFormValue(formData, [
      "text",
      "message",
      "Message",
      "comments",
      "Comments",
    ]),
    formId: form.id || undefined,
    formName,
    formType: resolveLeadFormType(form.id, formName) ?? undefined,
    consent: getConsent(form),
    [LEAD_HONEYPOT_FIELD]: getFormValue(formData, [LEAD_HONEYPOT_FIELD]) ?? "",
    ...attribution,
    submissionPage: window.location.href,
    clientTimestamp: new Date().toISOString(),
  };
  const problem = leadFormProblem(candidate);
  if (problem) return { problem: problem.message, field: problem.field };

  const validation = validateLeadPayload(candidate);

  return validation.ok ? { payload: validation.data } : { problem: GENERIC_PROBLEM };
}

/** Limits the server enforces, put on the fields themselves so nobody types past them and learns only after pressing Send. */
function limitFields(form: HTMLFormElement) {
  form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea").forEach((field) => {
    if (field.maxLength > 0) return;
    if (field instanceof HTMLTextAreaElement) field.maxLength = LEAD_NOTE_MAX;
    else if (field.type === "tel") field.maxLength = LEAD_PHONE_MAX;
    else if (field.type === "text" || field.type === "email") field.maxLength = LEAD_FIELD_MAX;
  });
}

function isOwnedTildaLeadForm(form: HTMLFormElement): boolean {
  if (
    !form.classList.contains("t-form") &&
    !form.classList.contains("js-form-proccess")
  ) {
    return false;
  }

  if (OWNED_TILDA_FORM_IDS.has(form.id)) {
    return true;
  }

  const formName = form
    .querySelector<HTMLInputElement>('input[name="tildaspec-formname"]')
    ?.value.trim()
    .toLowerCase();

  return formName ? OWNED_TILDA_FORM_NAMES.has(formName) : false;
}

function usesTildaRequiredRule(field: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) {
  return field.required || field.dataset.tildaReq === "1";
}

function passesLegacyValidation(form: HTMLFormElement): boolean {
  if (!form.checkValidity()) {
    form.reportValidity();
    return false;
  }

  const fields = form.querySelectorAll<
    HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
  >("input, select, textarea");

  for (const field of fields) {
    if (field.disabled || !usesTildaRequiredRule(field)) {
      continue;
    }

    if (
      (field instanceof HTMLInputElement &&
        (field.type === "checkbox" || field.type === "radio") &&
        !field.checked) ||
      (!(field instanceof HTMLInputElement) && !field.value.trim()) ||
      (field instanceof HTMLInputElement &&
        field.type !== "checkbox" &&
        field.type !== "radio" &&
        !field.value.trim())
    ) {
      field.focus();
      showLegacyError(form, "Please fill in the required fields");
      return false;
    }
  }

  return true;
}

function showLegacyError(form: HTMLFormElement, message: string) {
  let errorBox = form.querySelector<HTMLElement>(".js-errorbox-all");

  if (!errorBox) {
    errorBox = document.createElement("div");
    errorBox.className = "js-errorbox-all t-form__errorbox-wrapper";
    form.append(errorBox);
  }

  errorBox.setAttribute("role", "alert");

  let messageNode = errorBox.querySelector<HTMLElement>(".js-rule-error-all");
  if (!messageNode) {
    messageNode = document.createElement("span");
    messageNode.className = "js-rule-error js-rule-error-all";
    errorBox.append(messageNode);
  }

  messageNode.textContent = message;
  errorBox.style.display = "block";
}

function clearLegacyError(form: HTMLFormElement) {
  const errorBox = form.querySelector<HTMLElement>(".js-errorbox-all");
  if (errorBox) {
    errorBox.style.display = "none";
  }
}

function setPending(form: HTMLFormElement, pending: boolean) {
  form.setAttribute("aria-busy", String(pending));
  const controls = form.querySelectorAll<
    HTMLButtonElement | HTMLInputElement
  >('button[type="submit"], input[type="submit"]');

  controls.forEach((control) => {
    control.disabled = pending;
    control.classList.toggle("is-loading", pending);
  });
}

/** True when the page is about to leave for the thank-you page. */
function completeLegacySuccess(form: HTMLFormElement, lead: LeadPayload): boolean {
  trackLeadSuccess(form, lead);

  const successUrl =
    form.dataset.successUrl ||
    form
      .closest<HTMLElement>("[data-field-formmsgurl-value]")
      ?.dataset.fieldFormmsgurlValue;

  if (successUrl) {
    let destination = successUrl;
    try {
      const url = new URL(successUrl, window.location.href);
      if (url.origin === window.location.origin
        || url.origin === "https://thebasebev.com" || url.origin === "https://www.thebasebev.com") {
        destination = countryPath(`${url.pathname}${url.search}${url.hash}`, countryCodeFromPath(window.location.pathname));
      }
    } catch {
    }
    // Emptied just before leaving: a browser restores the fields it saw last, so
    // Back from the thank-you page no longer offers the same request to send again.
    window.setTimeout(() => {
      form.reset();
      window.location.assign(destination);
    }, 500);
    return true;
  }

  form.reset();
  form
    .querySelectorAll<HTMLElement>(".t-form__inputsbox")
    .forEach((container) => {
      container.style.display = "none";
    });

  const successBox = form.querySelector<HTMLElement>(".js-successbox");
  if (successBox) {
    successBox.style.display = "block";
    successBox.setAttribute("role", "status");
  }
  return false;
}

/** An answer from our server, as opposed to no answer at all. */
class LeadRefused extends Error {}

function getApiErrorMessage(body: unknown): string {
  if (
    typeof body === "object" &&
    body !== null &&
    "message" in body &&
    typeof body.message === "string" &&
    body.message.trim() !== ""
  ) {
    return body.message;
  }

  return "Something went wrong. Please try again.";
}

function attachHoneypot(form: HTMLFormElement) {
  if (form.querySelector(`input[name="${LEAD_HONEYPOT_FIELD}"]`)) {
    return;
  }

  const input = document.createElement("input");
  input.type = "text";
  input.name = LEAD_HONEYPOT_FIELD;
  input.tabIndex = -1;
  input.autocomplete = "new-password";
  input.readOnly = true;
  input.setAttribute("aria-hidden", "true");
  input.setAttribute("data-lpignore", "true");
  input.setAttribute("data-1p-ignore", "true");
  input.style.cssText =
    "position:absolute;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;";
  form.append(input);
}

export function LeadAttributionBridge() {
  useEffect(() => {
    const attribution = getFirstTouchAttribution();
    const pendingForms = new WeakSet<HTMLFormElement>();

    const armOwnedForms = () => {
      document
        .querySelectorAll<HTMLFormElement>("form")
        .forEach((form) => {
          if (isOwnedTildaLeadForm(form)) {
            attachHoneypot(form);
            limitFields(form);
          }
        });
    };

    armOwnedForms();

    const observer = new MutationObserver(armOwnedForms);
    observer.observe(document.body, { childList: true, subtree: true });

    const submitOwnedForm = (form: HTMLFormElement) => {
      if (pendingForms.has(form) || !passesLegacyValidation(form)) {
        return;
      }

      const built = buildLeadPayload(form, attribution);
      if ("problem" in built) {
        showLegacyError(form, built.problem);
        if (built.field) form.querySelector<HTMLElement>(PROBLEM_FIELDS[built.field])?.focus();
        return;
      }
      const { payload } = built;

      pendingForms.add(form);
      clearLegacyError(form);
      setPending(form, true);
      // While the thank-you page loads the button stays off: it used to come
      // back for half a second, and a second press sent the same request again.
      let leaving = false;

      void fetch("/api/leads", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: timeoutSignal(LEAD_TIMEOUT_MS),
      })
        .then(async (response) => {
          const body = await response.json().catch(() => null);
          if (!response.ok || body?.ok !== true) {
            throw new LeadRefused(getApiErrorMessage(body));
          }

          leaving = completeLegacySuccess(form, payload);
        })
        .catch((error: unknown) => {
          // A timed-out request may still have arrived upstream, so the message
          // points at WhatsApp rather than inviting a duplicate enquiry.
          const message = isTimeout(error)
            ? "The network is slow and we lost the connection. Your request may still have reached us, so please message us on WhatsApp rather than sending it twice."
            : error instanceof LeadRefused
              ? error.message
              // fetch itself failed: the browser's own words for it are "Failed to fetch".
              : "No connection, so nothing was sent. Check the internet and press the button again.";
          showLegacyError(form, message);
        })
        .finally(() => {
          if (leaving) return;
          pendingForms.delete(form);
          setPending(form, false);
        });
    };

    const handleSubmit = (event: SubmitEvent) => {
      if (!(event.target instanceof HTMLFormElement)) {
        return;
      }

      const form = event.target;
      if (!isOwnedTildaLeadForm(form)) {
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();
      submitOwnedForm(form);
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) {
        return;
      }

      const control = target.closest<HTMLButtonElement | HTMLInputElement>(
        'button[type="submit"], input[type="submit"], button:not([type])',
      );
      if (!control || control.disabled) {
        return;
      }

      const form = control.form ?? control.closest("form");
      if (!form || !isOwnedTildaLeadForm(form)) {
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();
      submitOwnedForm(form);
    };

    // A page brought back by the Back button keeps the state it left in: a
    // button switched off for good and a form that was already sent.
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      document.querySelectorAll<HTMLFormElement>("form").forEach((form) => {
        if (!isOwnedTildaLeadForm(form)) return;
        pendingForms.delete(form);
        setPending(form, false);
        clearLegacyError(form);
      });
    };

    window.addEventListener("click", handleClick, true);
    window.addEventListener("submit", handleSubmit, true);
    window.addEventListener("pageshow", handlePageShow);
    // From here the forms are ours; until now the guard in the page head held them.
    (window as unknown as Record<string, unknown>)[FORMS_READY_FLAG] = true;
    return () => {
      observer.disconnect();
      window.removeEventListener("click", handleClick, true);
      window.removeEventListener("submit", handleSubmit, true);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  return null;
}
