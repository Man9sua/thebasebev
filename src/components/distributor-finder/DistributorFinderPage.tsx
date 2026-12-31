"use client";

import { useState, useSyncExternalStore } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { DISTRIBUTOR_GROUPS, DISTRIBUTOR_MARKETS } from "@/data/distributor-markets";
import { COUNTRY_SUPPLY, supplyRoute } from "@/data/country-supply";
import { DISTRIBUTORS, digits } from "@/data/distributors";
import { COMPANY, SHOP_URL } from "@/lib/site-config";
import { countryCodeFromPath, countryPath } from "@/lib/country-paths";
import styles from "./DistributorFinderPage.module.css";
import { ChevronRight } from "@/components/site/Icons";

function subscribeMarket(change: () => void) {
  window.addEventListener("popstate", change);
  return () => window.removeEventListener("popstate", change);
}

function requestedMarket() {
  const code = new URLSearchParams(window.location.search).get("market")?.toUpperCase();
  return DISTRIBUTOR_MARKETS.find((market) => market.code === code)?.code ?? countryCodeFromPath(window.location.pathname);
}

const defaultMarket = () => "AE";

export function DistributorFinderPage() {
  const requestedCode = useSyncExternalStore(subscribeMarket, requestedMarket, defaultMarket);
  const [chosenCode, setChosenCode] = useState<string | null>(null);
  const selectedCode = chosenCode ?? requestedCode;
  const [query, setQuery] = useState("");
  const selected = DISTRIBUTOR_MARKETS.find((market) => market.code === selectedCode)!;
  const uae = selected.code === "AE";
  const partner = uae ? null : DISTRIBUTORS[selected.code] ?? null;
  const search = query.trim().toLocaleLowerCase();
  const filtered = DISTRIBUTOR_MARKETS.filter((market) =>
    `${market.name} ${market.code}`.toLocaleLowerCase().includes(search),
  );

  return (
    <main id="main" className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.intro}>
          <h1 className={styles.title}>Find your<br />distributor</h1>
          <p className={styles.lede}>
            Choose from {DISTRIBUTOR_MARKETS.length} markets to ask about local prices, stock,
            delivery and samples. Partner details are published as they are confirmed;
            the UAE team helps where local details are pending.
          </p>
        </div>

        <div className={styles.layout}>
          <div className={styles.countryList}>
            <label className={styles.search}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input name="distributorfinderpage-search-country"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search country"
                aria-label="Search country"
              />
            </label>
            {DISTRIBUTOR_GROUPS.map((group) => {
              const markets = filtered.filter((market) => market.group === group);
              if (!markets.length) return null;
              return (
                <div className={styles.group} key={group}>
                  <h2 className={styles.groupName}>{group}</h2>
                  <div className={styles.countries}>
                    {markets.map((market) => (
                      <button
                        type="button"
                        key={market.code}
                        className={`${styles.country} ${selectedCode === market.code ? styles.selected : ""}`}
                        aria-pressed={selectedCode === market.code}
                        aria-controls="distributor-details"
                        onClick={() => setChosenCode(market.code)}
                      >
                        <span>{market.name}</span>
                        <span className={styles.code}>{market.code}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            {!filtered.length && <p className={styles.noResults} role="status">No matching market. Contact the UAE team below.</p>}
          </div>

          <section className={styles.partner} id="distributor-details" aria-labelledby="distributor-partner-name">
            <div className={styles.partnerHeading}>
              <h2 id="distributor-partner-name" className={styles.partnerTitle}>
                {uae ? "The Base Beverage" : partner ? partner.company : "Partner details coming soon"}
              </h2>
              <span className={styles.languages}>{uae || partner ? selected.languages : "Partner languages pending"}</span>
            </div>
            {partner ? (
              <dl className={styles.details}>
                <div><dt>City</dt><dd>{partner.city}, {selected.name}</dd></div>
                {partner.address && <div><dt>Address</dt><dd>{partner.address}</dd></div>}
                <div><dt>Phone</dt><dd>{partner.phone ? <a className={styles.contactLink} href={`tel:+${digits(partner.phone)}`}>{partner.phone}</a> : "Through the UAE team"}</dd></div>
                <div><dt>Email</dt><dd>{partner.email ? <a className={styles.contactLink} href={`mailto:${partner.email}`}>{partner.email}</a> : <a className={styles.contactLink} href={COMPANY.emailHref}>{COMPANY.email}</a>}</dd></div>
                {partner.website && <div><dt>Website</dt><dd><a className={styles.contactLink} href={partner.website} target="_blank" rel="noopener">{partner.website.replace(/^https:\/\/(www\.)?/, "")}</a></dd></div>}
              </dl>
            ) : (
              <dl className={styles.details}>
                <div><dt>Address</dt><dd>{uae ? "Showroom, Dubai, UAE" : "Details pending"}</dd></div>
                <div><dt>Working hours</dt><dd>{uae ? "Mon to Sat, 9:00 to 18:00 GST" : "Details pending"}</dd></div>
                <div><dt>Phone</dt><dd>{uae ? <a className={styles.contactLink} href={COMPANY.phoneHref}>{COMPANY.phone}</a> : "Contact the UAE team"}</dd></div>
                <div><dt>Email</dt><dd>{uae ? <a className={styles.contactLink} href={COMPANY.emailHref}>{COMPANY.email}</a> : "Contact the UAE team"}</dd></div>
              </dl>
            )}
            <div className={styles.actions}>
              <a
                href={partner?.phone ? `https://wa.me/${digits(partner.phone)}?text=${encodeURIComponent("Hello, I found you on thebasebev.com and would like to order The Base products.")}` : uae ? COMPANY.whatsappHref : `${COMPANY.whatsappHref}?text=${encodeURIComponent(`Hello, I would like to find The Base distributor in ${selected.name}.`)}`}
                className={`${styles.pill} ${styles.red}`}
                target="_blank"
                rel="noreferrer noopener"
              >
                {uae || partner?.phone ? "WhatsApp" : "WhatsApp UAE team"}
              </a>
              <SiteLink href="/rnd#rnd-form" className={`${styles.pill} ${styles.outline}`}>My own Flavour</SiteLink>
              {uae && <a className={`${styles.pill} ${styles.shop}`} href={countryPath(SHOP_URL, selected.code)}>Shop online</a>}
            </div>
            <div className={styles.partnerFoot}>
              <p>
                {uae ? "Enquiries from this page go to The Base UAE team." : partner ? `${partner.company} supplies The Base products in ${selected.name}. If they do not answer within a working day, write to the UAE team.` : `Local contact details for ${selected.name} are not published yet. The UAE team will help with your enquiry.`}
              </p>
              {uae && <SiteLink href="/" className={styles.marketLink}>Open thebasebev.com/ae <ChevronRight className="ds-chevron" /></SiteLink>}
            </div>
          </section>
        </div>

        <div className={styles.support}>
          <section className={styles.supportCard} aria-labelledby="finder-not-listed">
            <h2 id="finder-not-listed">Not on the list?</h2>
            <p>We supply direct from the UAE to any country. Tell us your market and volume.</p>
            <SiteLink href="/contacts" className={`${styles.pill} ${styles.black}`}>Contact the UAE team</SiteLink>
            {/* What each border asks for, country by country. */}
            <p>Import rules and labels: {COUNTRY_SUPPLY.map((country, index) => (
              <span key={country.slug}>{index > 0 && ", "}<SiteLink href={supplyRoute(country.slug)} className="ds-link">{country.name}</SiteLink></span>
            ))}.</p>
          </section>
          <section className={styles.supportCard} aria-labelledby="finder-apply">
            <h2 id="finder-apply">Become a distributor</h2>
            <p>Discuss a partnership for your market. Territory rights depend on agreed scope, sales commitments and performance review.</p>
            {/* Weinberg, Traction: a new country grows on the distributor's warehouse and team, so we hand over a working start. */}
            <p>What a new distributor gets from us:</p>
            <ul className={styles.kit}>
              <li>A page for your country on this site, with your contacts</li>
              <li>Free samples and training for your team</li>
              <li>Every enquiry from your country on this site</li>
              <li>The cafés in your country we have already talked to</li>
            </ul>
            <SiteLink href="/distributors#distributor-form" className={`${styles.pill} ${styles.apply}`}>Apply for distribution</SiteLink>
          </section>
        </div>
      </div>
    </main>
  );
}
