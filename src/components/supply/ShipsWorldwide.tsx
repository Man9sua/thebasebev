import type { ReactNode } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import type { Translator } from "@/i18n/translate";

const MESSAGE = "Hello The Base, please send a price with shipping.\nCountry and city: \nProducts and quantity: ";

/** English readers get the page about shipping. It is not translated, so the others go straight to the export desk. */
export function ShippingLink({ t, className, children }: { t: Translator; className?: string; children: ReactNode }) {
  if (t.lang === "en") return <SiteLink href="/worldwide-shipping" className={className}>{children}</SiteLink>;
  return <a href={`${SITE_FACTS.exportWhatsapp.href}?text=${encodeURIComponent(MESSAGE)}`} className={className} target="_blank" rel="noopener noreferrer" data-track="whatsapp" data-location="ships-worldwide">{children}</a>;
}

/** Said on every product line and every translated home page: a buyer abroad must not think we sell in the UAE only. */
export function ShipsWorldwide({ t, className, titleClass, textClass }: { t: Translator; className?: string; titleClass?: string; textClass?: string }) {
  return (
    <section className={className} aria-labelledby="ships-title">
      <h2 id="ships-title" className={titleClass}>{t("We ship worldwide from the UAE")}</h2>
      <p className={textClass}>{t("Send a small order by air, or fill one pallet with different flavours and ship it by sea. Tell us the country and we reply with a price including shipping.")}</p>
      <p style={{ marginTop: 20 }}><ShippingLink t={t} className="ds-btn-secondary">{t("Ask for a price with shipping")}</ShippingLink></p>
    </section>
  );
}
