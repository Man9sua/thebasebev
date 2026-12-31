import base from "@/components/about/AboutPage.module.css";
import { ContactFields } from "@/components/forms/ContactFields";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { SiteLink } from "@/components/site/SiteLink";
import { publicPath } from "@/lib/site-paths";

/**
 * A lead form that goes the same way as every other: the form script posts it to /api/leads
 * as "Contact Us", and the request names itself in the product field, so the team sees in
 * Odoo which offer it came from.
 */
export function RequestForm({ id, request, detailsLabel, button, done }: { id: string; request: string; detailsLabel: string; button: string; done: string }) {
  return (
    <form id={id} className="t-form js-form-proccess" data-success-url={publicPath("/thank-you-form")}>
      <input type="hidden" name="tildaspec-formname" value="Contact Us" />
      <input type="hidden" name="product" value={request} />
      <div className={`t-form__inputsbox ${shared.fields}`}>
        <ContactFields />
        <label className={shared.full}><span>{detailsLabel}</span><textarea name="text" rows={5} /></label>
        <label className={`${shared.consent} ${shared.full}`}><input name="privacy-consent" type="checkbox" value="yes" required /><span>I agree to the <SiteLink href="/privacy" className="ds-link">Privacy Policy</SiteLink>.</span></label>
        <div className={`js-errorbox-all t-form__errorbox-wrapper ${shared.error} ${shared.full}`} style={{ display: "none" }} role="alert"><span className="js-rule-error js-rule-error-all" /></div>
        <button type="submit" className={`${base.act} ${base.dark} ${shared.full}`}>{button}</button>
      </div>
      <div className="js-successbox t-form__successbox" style={{ display: "none" }} role="status">{done}</div>
    </form>
  );
}
