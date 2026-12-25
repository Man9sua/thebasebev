import { isEmailAddress } from "./contact-format";
import {
  defaultFormName,
  isLeadFormType,
  resolveLeadFormType,
  type LeadFormType,
} from "@/lib/lead-forms";

export const LEAD_HONEYPOT_FIELD = "company_website";

export const LEAD_UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

export type LeadUtmKey = (typeof LEAD_UTM_KEYS)[number];

export type FirstTouchAttribution = {
  landingPage: string;
  referrer: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
};

export type LeadOrderItem = {
  name: string;
  sku?: string;
  quantity?: number;
  unitPrice?: number;
};

export type LeadOrderContext = {
  cartId?: string;
  currency?: string;
  total?: number;
  items?: LeadOrderItem[];
};

export type LeadPayload = FirstTouchAttribution & {
  name: string;
  email: string;
  phone?: string;
  country?: string;
  company?: string;
  product?: string;
  message?: string;
  formType: LeadFormType;
  formName: string;
  consent: boolean | null;
  submissionPage: string;
  order?: LeadOrderContext;
  clientTimestamp: string;
  honeypotTripped: boolean;
};

export type LeadValidationIssue = {
  field: string;
  message: string;
};

export type LeadValidationResult =
  | { ok: true; data: LeadPayload }
  | { ok: false; issues: LeadValidationIssue[] };

const MAX_URL_LENGTH = 4_096;
export const MAX_MESSAGE_LENGTH = 4_000;
export const MAX_SHORT_TEXT_LENGTH = 255;
const MAX_UTM_LENGTH = 512;
const MAX_ORDER_ITEMS = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readRequiredString(
  source: Record<string, unknown>,
  field: string,
  maxLength: number,
  issues: LeadValidationIssue[],
): string {
  const value = source[field];

  if (typeof value !== "string" || value.trim() === "") {
    issues.push({ field, message: `${field} is required` });
    return "";
  }

  const normalized = value.trim();
  if (normalized.length > maxLength) {
    issues.push({ field, message: `${field} is too long` });
  }

  return normalized.slice(0, maxLength);
}

function readOptionalString(
  source: Record<string, unknown>,
  field: string,
  maxLength: number,
  issues: LeadValidationIssue[],
): string | undefined {
  const value = source[field];

  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  if (typeof value !== "string") {
    issues.push({ field, message: `${field} must be a string` });
    return undefined;
  }

  const normalized = value.trim();
  if (normalized.length > maxLength) {
    issues.push({ field, message: `${field} is too long` });
  }

  return normalized.slice(0, maxLength) || undefined;
}

function readNullableUtm(
  source: Record<string, unknown>,
  field: LeadUtmKey,
  issues: LeadValidationIssue[],
): string | null {
  const value = source[field];

  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    issues.push({ field, message: `${field} must be a string or null` });
    return null;
  }

  const normalized = value.trim();
  if (normalized.length > MAX_UTM_LENGTH) {
    issues.push({ field, message: `${field} is too long` });
  }

  return normalized.slice(0, MAX_UTM_LENGTH) || null;
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function readOptionalNumber(
  source: Record<string, unknown>,
  field: string,
  issues: LeadValidationIssue[],
): number | undefined {
  const value = source[field];
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    issues.push({ field, message: `${field} must be a non-negative number` });
    return undefined;
  }

  return value;
}

function readOrder(
  value: unknown,
  issues: LeadValidationIssue[],
): LeadOrderContext | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  if (!isRecord(value)) {
    issues.push({ field: "order", message: "order must be an object" });
    return undefined;
  }

  const cartId = readOptionalString(
    value,
    "cartId",
    MAX_SHORT_TEXT_LENGTH,
    issues,
  );
  const currency = readOptionalString(value, "currency", 16, issues);
  const total = readOptionalNumber(value, "total", issues);
  let items: LeadOrderItem[] | undefined;

  if (value.items !== undefined) {
    if (!Array.isArray(value.items) || value.items.length > MAX_ORDER_ITEMS) {
      issues.push({
        field: "order.items",
        message: `order.items must contain at most ${MAX_ORDER_ITEMS} items`,
      });
    } else {
      items = value.items.flatMap((item, index) => {
        if (!isRecord(item)) {
          issues.push({
            field: `order.items.${index}`,
            message: "order item must be an object",
          });
          return [];
        }

        const itemIssues: LeadValidationIssue[] = [];
        const name = readRequiredString(
          item,
          "name",
          MAX_SHORT_TEXT_LENGTH,
          itemIssues,
        );
        const sku = readOptionalString(
          item,
          "sku",
          MAX_SHORT_TEXT_LENGTH,
          itemIssues,
        );
        const quantity = readOptionalNumber(item, "quantity", itemIssues);
        const unitPrice = readOptionalNumber(item, "unitPrice", itemIssues);

        issues.push(
          ...itemIssues.map((issue) => ({
            ...issue,
            field: `order.items.${index}.${issue.field}`,
          })),
        );

        return [{ name, sku, quantity, unitPrice }];
      });
    }
  }

  return { cartId, currency, total, items };
}

type LeadUtmFields = Pick<FirstTouchAttribution, LeadUtmKey>;

/** The five utm_* fields, read in LEAD_UTM_KEYS order so issues keep their order. */
function readUtmFields(
  source: Record<string, unknown>,
  issues: LeadValidationIssue[],
): LeadUtmFields {
  const fields = {} as LeadUtmFields;
  for (const key of LEAD_UTM_KEYS) {
    fields[key] = readNullableUtm(source, key, issues);
  }
  return fields;
}

export function createFirstTouchAttribution(
  landingPage: string,
  referrer: string,
  searchParams: URLSearchParams,
): FirstTouchAttribution {
  const query = new Map<string, string>();
  searchParams.forEach((value, key) => {
    const normalizedKey = key.toLowerCase();
    if (!query.has(normalizedKey)) {
      query.set(normalizedKey, value);
    }
  });

  const utm = {} as LeadUtmFields;
  for (const key of LEAD_UTM_KEYS) {
    utm[key] = query.get(key) || null;
  }
  return { landingPage, referrer, ...utm };
}

export function parseFirstTouchAttribution(
  value: unknown,
): FirstTouchAttribution | null {
  if (!isRecord(value)) {
    return null;
  }

  const issues: LeadValidationIssue[] = [];
  const landingPage = readRequiredString(value, "landingPage", MAX_URL_LENGTH, issues);
  const referrer = readOptionalString(value, "referrer", MAX_URL_LENGTH, issues);
  const attribution: FirstTouchAttribution = {
    landingPage,
    referrer: referrer ?? "",
    ...readUtmFields(value, issues),
  };

  return issues.length === 0 && isHttpUrl(landingPage) ? attribution : null;
}

/**
 * The form type comes from formType when the client sends one; legacy Tilda
 * forms send only a form id or name, which resolve through lead-forms.
 */
function readFormType(
  input: Record<string, unknown>,
  formId: string | undefined,
  formName: string | undefined,
  issues: LeadValidationIssue[],
): LeadFormType | null {
  const requested = input.formType;
  if (requested === undefined || requested === null || requested === "") {
    const resolved = resolveLeadFormType(formId, formName);
    if (!resolved) {
      issues.push({ field: "formType", message: "formType is required" });
    }
    return resolved;
  }
  if (isLeadFormType(requested)) {
    return requested;
  }
  issues.push({ field: "formType", message: "formType is not allowed" });
  return null;
}

/** consent is optional, but when present it must be a real boolean. */
function readConsent(
  input: Record<string, unknown>,
  issues: LeadValidationIssue[],
): boolean | null {
  const value = input.consent;
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "boolean") {
    return value;
  }
  issues.push({ field: "consent", message: "consent must be boolean or null" });
  return null;
}

/** Format checks for fields that are present; a missing field is reported by its reader. */
function checkFormats(
  fields: { email: string; landingPage: string; submissionPage: string; clientTimestamp: string },
  issues: LeadValidationIssue[],
): void {
  if (fields.email && !isEmailAddress(fields.email)) {
    issues.push({ field: "email", message: "email is invalid" });
  }
  if (fields.landingPage && !isHttpUrl(fields.landingPage)) {
    issues.push({ field: "landingPage", message: "landingPage is invalid" });
  }
  if (fields.submissionPage && !isHttpUrl(fields.submissionPage)) {
    issues.push({ field: "submissionPage", message: "submissionPage is invalid" });
  }
  if (fields.clientTimestamp && !Number.isFinite(Date.parse(fields.clientTimestamp))) {
    issues.push({ field: "clientTimestamp", message: "clientTimestamp is invalid" });
  }
}

export function validateLeadPayload(input: unknown): LeadValidationResult {
  if (!isRecord(input)) {
    return {
      ok: false,
      issues: [{ field: "payload", message: "payload must be an object" }],
    };
  }

  const issues: LeadValidationIssue[] = [];
  const name = readRequiredString(input, "name", MAX_SHORT_TEXT_LENGTH, issues);
  const email = readRequiredString(input, "email", MAX_SHORT_TEXT_LENGTH, issues).toLowerCase();
  const formId = readOptionalString(input, "formId", MAX_SHORT_TEXT_LENGTH, issues);
  const requestedName = readOptionalString(input, "formName", MAX_SHORT_TEXT_LENGTH, issues);
  const formType = readFormType(input, formId, requestedName, issues);
  const formName = requestedName ?? (formType ? defaultFormName(formType) : "");
  const landingPage = readRequiredString(input, "landingPage", MAX_URL_LENGTH, issues);
  const submissionPage = readRequiredString(input, "submissionPage", MAX_URL_LENGTH, issues);
  const clientTimestamp = readRequiredString(input, "clientTimestamp", 64, issues);

  checkFormats({ email, landingPage, submissionPage, clientTimestamp }, issues);
  const consent = readConsent(input, issues);

  const honeypotValue = input[LEAD_HONEYPOT_FIELD];
  const honeypotTripped = typeof honeypotValue === "string" && honeypotValue.trim() !== "";

  if (!formType) {
    return { ok: false, issues };
  }

  const data: LeadPayload = {
    name,
    email,
    phone: readOptionalString(input, "phone", MAX_SHORT_TEXT_LENGTH, issues),
    country: readOptionalString(input, "country", 128, issues),
    company: readOptionalString(input, "company", MAX_SHORT_TEXT_LENGTH, issues),
    product: readOptionalString(input, "product", MAX_SHORT_TEXT_LENGTH, issues),
    message: readOptionalString(input, "message", MAX_MESSAGE_LENGTH, issues),
    formType,
    formName,
    consent,
    honeypotTripped,
    landingPage,
    submissionPage,
    referrer: readOptionalString(input, "referrer", MAX_URL_LENGTH, issues) ?? "",
    ...readUtmFields(input, issues),
    order: readOrder(input.order, issues),
    clientTimestamp,
  };

  return issues.length === 0 ? { ok: true, data } : { ok: false, issues };
}
