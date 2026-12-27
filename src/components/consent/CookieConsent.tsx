"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { CONSENT_TEXT } from "@/i18n/consent-text";
import { languageOf, readLanguagePath } from "@/i18n/languages";
import {
  CONSENT_DENIED,
  CONSENT_GRANTED,
  type Consent,
  consentSnapshot,
  serverConsentSnapshot,
  subscribeConsent,
  subscribeConsentSettings,
  writeConsent,
} from "@/lib/consent";
import styles from "./CookieConsent.module.css";

const REVEAL_DELAY = 1_000;

const CATEGORIES = ["analytics", "marketing"] as const;

export function CookieConsent() {
  const { language } = readLanguagePath(usePathname() ?? "/ae");
  const text = CONSENT_TEXT[language];
  const locale = { lang: language, dir: languageOf(language)?.dir ?? "ltr" };
  const consent = useSyncExternalStore(
    subscribeConsent,
    consentSnapshot,
    serverConsentSnapshot,
  );

  const [visible, setVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draft, setDraft] = useState<Consent>(CONSENT_DENIED);
  const dialogRef = useRef<HTMLDivElement>(null);

  const undecided = consent === null;

  useEffect(() => {
    if (!undecided) return;
    const timer = window.setTimeout(() => setVisible(true), REVEAL_DELAY);
    return () => window.clearTimeout(timer);
  }, [undecided]);

  const openSettings = useCallback(() => {
    setDraft(consentSnapshot() ?? CONSENT_DENIED);
    setSettingsOpen(true);
  }, []);

  useEffect(() => subscribeConsentSettings(openSettings), [openSettings]);

  const store = useCallback((next: Consent) => {
    writeConsent(next);
    setSettingsOpen(false);
  }, []);

  useEffect(() => {
    if (!settingsOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setSettingsOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    const focusTimer = window.setTimeout(() => dialogRef.current?.focus(), 60);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [settingsOpen]);

  return (
    <>
      {undecided && !settingsOpen && (
        <section
          className={`${styles.banner} ${visible ? styles.bannerIn : ""}`}
          aria-label={text.cookies}
          data-cookie-banner=""
          {...locale}
        >
          <div className={styles.copy}>
            <span className={styles.title}>{text.cookies}</span>
            <p className={styles.text}>
              <span className={styles.longText}>{text.long}</span>
              <span className={styles.shortText}>{text.short}</span>{" "}
              <SiteLink href="/cookie-policy" className={`${styles.policy} ds-link`}>
                {text.policy}
              </SiteLink>
              {` ${text.or} `}
              <button type="button" className={styles.settingsLink} onClick={openSettings}>
                {text.settings}
              </button>
            </p>
          </div>

          <div className={styles.buttons}>
            <button type="button" className={`${styles.primaryAction} ds-btn-primary ds-btn-sm`} onClick={() => store(CONSENT_GRANTED)}>
              {text.accept}
            </button>
            <button type="button" className={`${styles.secondaryAction} ds-btn-secondary ds-btn-sm`} onClick={() => store(CONSENT_DENIED)}>
              {text.reject}
            </button>
          </div>
        </section>
      )}

      {settingsOpen && (
        <div className={styles.scrim}>
          <div
            ref={dialogRef}
            className={styles.dialog}
            role="dialog"
            {...locale}
            aria-modal="true"
            aria-labelledby="cookie-settings-title"
            tabIndex={-1}
          >
            <div className={styles.dialogHead}>
              <h2 id="cookie-settings-title" className={styles.dialogTitle}>
                {text.title}
              </h2>
              <button
                type="button"
                className={styles.close}
                onClick={() => setSettingsOpen(false)}
                aria-label={text.close}
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>

            <div className={styles.rows}>
              <div className={styles.row}>
                <div className={styles.rowCopy}>
                  <span className={styles.rowTitle}>{text.necessary}</span>
                  <span className={styles.rowBody}>{text.necessaryText}</span>
                </div>
                <span className={styles.always}>{text.always}</span>
              </div>

              {CATEGORIES.map((category) => (
                <label key={category} className={styles.row}>
                  <span className={styles.rowCopy}>
                    <span className={styles.rowTitle}>{text[category]}</span>
                    <span className={styles.rowBody}>{text[`${category}Text`]}</span>
                  </span>
                  <span className={styles.switch}>
                    <input name="cookieconsent-checkbox"
                      type="checkbox"
                      checked={draft[category]}
                      onChange={(event) => {
                        const { checked } = event.currentTarget;
                        setDraft((current) => ({ ...current, [category]: checked }));
                      }}
                    />
                    <span className={styles.knob} aria-hidden="true" />
                  </span>
                </label>
              ))}
            </div>

            <div className={styles.dialogButtons}>
              <button type="button" className={styles.primaryAction} onClick={() => store(draft)}>
                {text.save}
              </button>
              <button
                type="button"
                className={styles.secondaryAction}
                onClick={() => store(CONSENT_GRANTED)}
              >
                {text.acceptAll}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
