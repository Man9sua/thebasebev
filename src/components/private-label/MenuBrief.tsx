"use client";

import { useEffect, useRef } from "react";
import base from "@/components/about/AboutPage.module.css";
import { ContactFields } from "@/components/forms/ContactFields";
import { SiteLink } from "@/components/site/SiteLink";
import type { BriefText } from "./client-text";
import styles from "./PrivateLabelPage.module.css";

export const BRIEF_EVENT = "private-label:brief";

/** Form id, field names and form name stay as they were, so leads land in the same place. */
export function MenuBrief({ text, lang = "en" }: { text: BriefText; lang?: string }) {
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const fill = (event: Event) => {
      const area = field.current;
      const line = (event as CustomEvent<string>).detail;
      if (area && !area.value.includes(line)) area.value = [line, area.value].filter(Boolean).join("\n");
    };
    window.addEventListener(BRIEF_EVENT, fill);
    return () => window.removeEventListener(BRIEF_EVENT, fill);
  }, []);

  return (
    <form id="form1855232921" className="t-form js-form-proccess" data-success-url="/thank-you-form">
      <input type="hidden" name="tildaspec-formname" value="Custom flavor for your brand" />
      {lang !== "en" && <input type="hidden" name="language" value={lang} />}
      <div className={`t-form__inputsbox ${styles.fields}`}>
        <ContactFields t={(label) => text.contact[label] ?? label} />
        <label className={styles.full}><span>{text.need}</span><select name="product">{text.needs.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label className={styles.full}><span>{text.details}</span><textarea ref={field} name="text" rows={4} /></label>
        <label className={`${styles.consent} ${styles.full}`}><input name="privacy-consent" type="checkbox" value="yes" required /><span>{text.consentBefore}<SiteLink href="/privacy" className="ds-link">{text.privacy}</SiteLink>{text.consentAfter}</span></label>
        <div className={`js-errorbox-all t-form__errorbox-wrapper ${styles.error} ${styles.full}`} style={{ display: "none" }} role="alert"><span className="js-rule-error js-rule-error-all" /></div>
        <button type="submit" className={`${base.act} ${base.dark} ${styles.full}`}>{text.send}</button>
      </div>
      <div className="js-successbox t-form__successbox" style={{ display: "none" }} role="status">{text.done}</div>
    </form>
  );
}
