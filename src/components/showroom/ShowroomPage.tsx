"use client";

import { useEffect, useState } from "react";
import { SITE_FACTS } from "@/content/site-facts";
import { COMPANY } from "@/lib/site-config";
import { publicPath } from "@/lib/site-paths";
import { SiteLink } from "@/components/site/SiteLink";
import { ShowroomMap } from "./ShowroomMap";
import styles from "./ShowroomPage.module.css";


const TIMES = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"] as const;
const INTERESTS = ["Chocolate", "Matcha and colour powders", "Frappe", "Chai and karak", "Sugar free"] as const;

const STEPS = [
  { title: "Tell us about your bar", text: "Your menu, your equipment and the price per cup you want to reach." },
  { title: "Taste", text: "Choose the drinks you are interested in and try them side by side." },
  { title: "Make one yourself", text: "Weigh the dose, add milk, steam or shake. You see how your own team will work with it." },
  { title: "Count the cup", text: "We work out the cost of one cup." },
] as const;

const PHOTOS = [
  { file: "bar", alt: "The bar of The Base showroom with stools, an espresso machine and a blender", text: "The bar with an espresso machine, a grinder and a blender" },
  { file: "drink", alt: "A mint and lime drink on the showroom bar", text: "Every drink is made in front of you" },
  { file: "table", alt: "The meeting table and the stairs in The Base showroom", text: "A table to go through your menu" },
] as const;

// The next three weeks of opening days in Dubai, Monday to Saturday, shown as dd/mm/yyyy.
function visitDays() {
  const days: { value: string; label: string }[] = [];
  const now = new Date();
  for (let offset = 1; days.length < 18 && offset < 30; offset++) {
    const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + offset, 8));
    if (day.getUTCDay() === 0) continue;
    const dd = String(day.getUTCDate()).padStart(2, "0"), mm = String(day.getUTCMonth() + 1).padStart(2, "0"), yyyy = day.getUTCFullYear();
    const weekday = day.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
    days.push({ value: `${yyyy}-${mm}-${dd}`, label: `${weekday}, ${dd}/${mm}/${yyyy}` });
  }
  return days;
}

/** cupPrice: null where the UAE price list is not the price, as in a country with its own distributor. */
export function ShowroomPage({ cupPrice }: { cupPrice: string | null }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState<string>(TIMES[1]);
  const [guests, setGuests] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  // Built after hydration: the page is prerendered, the dates depend on today.
  const [days, setDays] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => { queueMicrotask(() => setDays(visitDays())); }, []);

  const toggle = (interest: string) =>
    setInterests((current) => current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest]);


  const message = [
    "Showroom tasting request",
    `Date: ${days.find((day) => day.value === date)?.label ?? "not chosen"}`,
    `Time: ${time}`,
    `Guests: ${guests || "not specified"}`,
    `Interested in: ${interests.length ? interests.join(", ") : "not specified"}`,
  ].join("\n");

  // On a phone the button to the form stays in reach above and below it.
  const [bar, setBar] = useState(false);
  useEffect(() => {
    const form = document.getElementById("form-showroom-tasting");
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setBar(!entry.isIntersecting));
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={`${styles.section} ${styles.standalone}`} aria-labelledby="showroom-title" data-surface="light">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 id="showroom-title">Make a drink for your menu in our Dubai showroom</h1>
          <p>Bring your menu. In 45 to 60 minutes you taste, make a drink yourself and see what one cup costs. It is free. For owners, buyers and head baristas of cafés, hotels and restaurants, and for distributors.</p>
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized showroom photo */}
          <img className={styles.photo} src="/images/about/showroom-1312.webp" srcSet="/images/about/showroom-750.webp 750w, /images/about/showroom-1312.webp 1312w" sizes="(max-width: 767px) 100vw, 45vw" width={1312} height={984} alt="The Base showroom in Dubai with a working bar" fetchPriority="high" decoding="async" />
        </div>

        <form
          id="form-showroom-tasting"
          className={`t-form js-form-proccess ${styles.form}`}
          data-success-url={publicPath("/thank-you-form?for=tasting")}
          data-analytics-form-type="tasting"
        >
          <input type="hidden" name="tildaspec-formname" value="Contact Us" />
          <input type="hidden" name="product" value="Showroom tasting" />
          <input type="hidden" name="text" value={message} />
          <div className={`t-form__inputsbox ${styles.fields}`}>
            <label><span>Full name</span><input name="name" type="text" autoComplete="name" required /></label>
            <label><span>Phone / WhatsApp</span><input name="Phone" type="tel" autoComplete="tel" placeholder="+971" required /></label>
            <label className={styles.full}><span>Email</span><input name="email" type="email" autoComplete="email" required /></label>
            <label>
              <span>Preferred date</span>
              <select name="visit-date" value={date} onChange={(event) => setDate(event.target.value)} required>
                <option value="" disabled>Choose a day</option>
                {days.map((day) => <option key={day.value} value={day.value}>{day.label}</option>)}
              </select>
            </label>
            <label>
              <span>Time</span>
              <select name="visit-time" value={time} onChange={(event) => setTime(event.target.value)}>
                {TIMES.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
            <input type="hidden" name="country" value="United Arab Emirates" />
            <details className={`${styles.full} ${styles.extra}`}>
              <summary>Add details (optional)</summary>
              <div className={styles.fields}>
            <label>
              <span>Guests</span>
              <select name="visit-guests" value={guests} onChange={(event) => setGuests(event.target.value)}>
                <option value="">Not decided yet</option>
                {["1", "2", "3", "4", "5", "6+"].map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
            <fieldset className={styles.full}>
              <legend>What would you like to taste?</legend>
              <div className={styles.areas}>
                {INTERESTS.map((option) => (
                  <label key={option}>
                    <input type="checkbox" name="interest" value={option} checked={interests.includes(option)} onChange={() => toggle(option)} />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </fieldset>
              </div>
            </details>
            <div className={`js-errorbox-all t-form__errorbox-wrapper ${styles.full} ${styles.error}`} style={{ display: "none" }} role="alert"><span className="js-rule-error js-rule-error-all" /></div>
            <label className={`${styles.agreement} ${styles.full}`}><input name="privacy-consent" type="checkbox" value="yes" required /><span>I agree to the <SiteLink href="/privacy" className="ds-link">Privacy Policy</SiteLink>.</span></label>
            <button className={`${styles.book} ${styles.full}`} type="submit">Book a tasting</button>
            <p className={`${styles.full} ${styles.proof}`}>12+ large chains in the Middle East built their menu with us.</p>
            <p className={`${styles.hint} ${styles.full}`}>We confirm the slot by phone or WhatsApp within one working day. Questions: <a href={COMPANY.whatsappHref} data-track="whatsapp">WhatsApp</a> or <a href={COMPANY.phoneHref} data-track="phone">{COMPANY.phone}</a>.</p>
          </div>
          <div className={`js-successbox t-form__successbox ${styles.success}`} style={{ display: "none" }} role="status">Thank you. We confirm the day and the time within one business day.</div>
        </form>
      </div>
      <div className={styles.visit}>
        <h2>What happens at the bar</h2>
        <ol className={styles.steps}>
          {STEPS.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.text}{step.title === "Count the cup" && cupPrice && ` For Matcha Classic the base is ${cupPrice}, before milk.`}</p></li>)}
        </ol>
        <ul className={styles.photos}>
          {PHOTOS.map((photo) => (
            <li key={photo.file}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized showroom photo */}
              <img src={`/images/showroom/${photo.file}-1200.webp`} srcSet={`/images/showroom/${photo.file}-640.webp 640w, /images/showroom/${photo.file}-1200.webp 1200w`} sizes="(max-width: 767px) 78vw, 30vw" width={1200} height={1500} alt={photo.alt} loading="lazy" decoding="async" />
              {photo.text}
            </li>
          ))}
        </ul>
        <p className={styles.leave}>You leave with the recipes in grams, the cost per cup and free samples of the drinks you liked.</p>
      </div>
      <div className={styles.place}>
        <div>
          <h2>How to find us</h2>
          <p>{SITE_FACTS.showroom.address}</p>
          <p>{SITE_FACTS.showroom.hoursSentence}. Closed on Sunday.</p>
          <a className="ds-btn-secondary ds-btn-sm" href={SITE_FACTS.showroom.directions} target="_blank" rel="noopener">Get directions</a>
        </div>
        {/* Live map in grey with our pin: drag and zoom. Until it loads, our drawn map; a tap on the pin opens Google Maps. */}
        <div className={styles.map}>
          <ShowroomMap href={SITE_FACTS.showroom.directions} />
        </div>
      </div>
      <div className={styles.bar} data-visible={bar || undefined} inert={!bar} data-fab-avoid>
        <button type="button" onClick={() => {
          const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          document.getElementById("form-showroom-tasting")?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
        }}>Book a tasting</button>
      </div>
    </section>
  );
}
