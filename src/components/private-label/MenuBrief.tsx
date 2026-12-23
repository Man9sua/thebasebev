"use client";

import { useEffect, useRef } from "react";
import base from "@/components/about/AboutPage.module.css";
import { SiteLink } from "@/components/site/SiteLink";
import styles from "./PrivateLabelPage.module.css";

export const BRIEF_EVENT = "private-label:brief";

const NEEDS = ["New drinks for our menu", "Our own flavour", "Your products in our pack", "Something else"];

/** Form id, field names and form name stay as they were, so leads land in the same place. */
export function MenuBrief() {
  const text = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const fill = (event: Event) => {
      const field = text.current;
      const line = (event as CustomEvent<string>).detail;
      if (field && !field.value.includes(line)) field.value = [line, field.value].filter(Boolean).join("\n");
    };
    window.addEventListener(BRIEF_EVENT, fill);
    return () => window.removeEventListener(BRIEF_EVENT, fill);
  }, []);

  return (
    <form id="form1855232921" className="t-form js-form-proccess" data-success-url="/thank-you-form">
      <input type="hidden" name="tildaspec-formname" value="Custom flavor for your brand" />
      <div className={`t-form__inputsbox ${styles.fields}`}>
        <label><span>Full name</span><input name="name" type="text" autoComplete="name" required /></label>
        <label><span>Company</span><input name="company" type="text" autoComplete="organization" /></label>
        <label><span>Phone / WhatsApp</span><input name="Phone" type="tel" autoComplete="tel" required /></label>
        <label><span>Email</span><input name="email" type="email" autoComplete="email" required /></label>
        <label className={styles.full}><span>What do you need?</span><select name="product">{NEEDS.map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className={styles.full}><span>Outlets, country and the drinks you have in mind</span><textarea ref={text} name="text" rows={4} /></label>
        <label className={`${styles.consent} ${styles.full}`}><input name="privacy-consent" type="checkbox" value="yes" required /><span>I agree to the <SiteLink href="/privacy" className="ds-link">Privacy Policy</SiteLink>.</span></label>
        <div className={`js-errorbox-all t-form__errorbox-wrapper ${styles.error} ${styles.full}`} style={{ display: "none" }} role="alert"><span className="js-rule-error js-rule-error-all" /></div>
        <button type="submit" className={`${base.act} ${base.dark} ${styles.full}`}>Send</button>
      </div>
      <div className="js-successbox t-form__successbox" style={{ display: "none" }} role="status">Thank you. We have your request and will write to you.</div>
    </form>
  );
}
