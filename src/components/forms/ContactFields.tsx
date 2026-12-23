type Translate = (text: string) => string;
const same: Translate = (text) => text;

/**
 * Name, company, email and phone, written once for every lead form.
 * The names are what /api/leads reads, so they change here or nowhere.
 */
export function ContactFields({ company = "optional", t = same }: { company?: "optional" | "required"; t?: Translate }) {
  return (
    <>
      <label><span>{t("Full name")}</span><input name="name" type="text" autoComplete="name" required /></label>
      <label><span>{t("Company")}</span><input name="company" type="text" autoComplete="organization" required={company === "required"} /></label>
      <label><span>{t("Email")}</span><input name="email" type="email" autoComplete="email" dir="ltr" required /></label>
      <label><span>{t("Phone / WhatsApp")}</span><input name="Phone" type="tel" autoComplete="tel" dir="ltr" placeholder="+971" required /></label>
    </>
  );
}
