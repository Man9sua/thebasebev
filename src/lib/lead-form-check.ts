import { isEmailAddress, isPhoneNumber } from "./contact-format";

// What a lead form tells the person before anything is sent. The server checks
// again, but its answer for all of these was one line, "Please check the
// required fields", under a form whose required fields were all filled.

export const LEAD_FIELD_MAX = 255;
export const LEAD_PHONE_MAX = 40;
export const LEAD_MESSAGE_MAX = 4000;
// The message some forms send is the note plus lines the form adds (a date, an
// area, a list of products), so the note itself gets less than the whole limit.
export const LEAD_NOTE_MAX = 3000;

export type LeadFormValues = Readonly<{ name?: string; email?: string; phone?: string; company?: string; country?: string; product?: string; message?: string }>;
export type LeadFormProblem = Readonly<{ field: keyof LeadFormValues; message: string }>;

const LABELS: Record<Exclude<keyof LeadFormValues, "email" | "phone" | "message">, string> = { name: "name", company: "company name", country: "country", product: "product" };

export function leadFormProblem(values: LeadFormValues): LeadFormProblem | null {
  if (values.email && !isEmailAddress(values.email)) {
    return { field: "email", message: "Please check the email address. It needs the full domain, for example name@cafe.com." };
  }
  if (values.phone && (values.phone.length > LEAD_PHONE_MAX || !isPhoneNumber(values.phone))) {
    return { field: "phone", message: "Please check the phone number. Use digits with the country code, for example +971 50 123 4567." };
  }
  for (const field of Object.keys(LABELS) as (keyof typeof LABELS)[]) {
    if ((values[field]?.length ?? 0) > LEAD_FIELD_MAX) return { field, message: `The ${LABELS[field]} is too long. Please shorten it to ${LEAD_FIELD_MAX} characters.` };
  }
  if ((values.message?.length ?? 0) > LEAD_MESSAGE_MAX) {
    return { field: "message", message: `Your message is too long. Please shorten it to ${LEAD_MESSAGE_MAX.toLocaleString("en-US")} characters.` };
  }
  return null;
}
