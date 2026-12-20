"use client";

import { useEffect, useState } from "react";
import { COMPANY } from "@/lib/site-config";
import { publicPath } from "@/lib/site-paths";
import { SiteLink } from "@/components/site/SiteLink";
import styles from "./ShowroomPage.module.css";

const DIRECTIONS_HREF = "https://maps.app.goo.gl/Yyp9hxTtiFChTNt3A";
const MAP_EMBED = "https://www.google.com/maps?q=The+Base+showroom,+Al+Quoz+Industrial+Area+2,+Dubai&ll=25.1244211,55.2445616&z=14&hl=en&output=embed";
// Showroom photos go here (3 frames) once real photos arrive; the gallery stays hidden while empty.
const SHOWROOM_PHOTOS: readonly { src: string; alt: string }[] = [];

const TIMES = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"] as const;
const INTERESTS = ["Frappe", "Matcha and colour powders", "Chocolate", "Chai and karak", "Milkshake", "Iced tea", "Purées and sauces", "Sugar free", "Private label"] as const;

const VISIT = [
  { title: "Address", text: "Al Quoz Industrial Area 2, Dubai, UAE" },
  { title: "Hours", text: "Monday to Saturday, 9:00 to 18:00. Closed on Sunday." },
  { title: "What happens at a tasting", text: "We prepare drinks from the ingredients you choose on a working bar, show the full range of packs and talk through recipes, cost per cup and a menu for your venue." },
  { title: "Who it is for", text: "Owners, buyers and head baristas of cafés, chains, hotels and restaurants, and distributors. About 45 to 60 minutes." },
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

export function ShowroomPage() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState<string>(TIMES[1]);
  const [guests, setGuests] = useState("2");
  const [interests, setInterests] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  // Built after hydration: the page is prerendered, the dates depend on today.
  const [days, setDays] = useState<{ value: string; label: string }[]>([]);
  useEffect(() => { queueMicrotask(() => setDays(visitDays())); }, []);

  const toggle = (interest: string) =>
    setInterests((current) => current.includes(interest) ? current.filter((item) => item !== interest) : [...current, interest]);


  const message = [
    "Showroom tasting request",
    `Date: ${days.find((day) => day.value === date)?.label ?? "not chosen"}`,
    `Time: ${time}`,
    `Guests: ${guests}`,
    `Interested in: ${interests.length ? interests.join(", ") : "not specified"}`,
    notes,
  ].filter(Boolean).join("\n");

  return (
    <section className={`${styles.section} ${styles.standalone}`} aria-labelledby="showroom-title" data-surface="light">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h1 id="showroom-title">Taste the range in Al Quoz</h1>
          <p>Book a free tasting at The Base showroom in Dubai. Try our beverage ingredients on a working bar and leave with recipes for your menu.</p>
          <ul className={styles.facts}>
            {VISIT.map((item) => <li key={item.title}><strong>{item.title}</strong><span>{item.text}</span></li>)}
          </ul>
          <iframe className={styles.map} src={MAP_EMBED} title="Map: The Base showroom, Al Quoz Industrial Area 2, Dubai" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
          <a className="ds-btn-secondary ds-btn-sm" href={DIRECTIONS_HREF} target="_blank" rel="noopener">Get directions</a>
          {SHOWROOM_PHOTOS.length > 0 && (
            <div className={styles.photos}>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized showroom photos */}
              {SHOWROOM_PHOTOS.slice(0, 3).map((photo) => <img key={photo.src} src={photo.src} alt={photo.alt} loading="lazy" decoding="async" />)}
            </div>
          )}
        </div>

        <form
          id="form-showroom-tasting"
          className={`t-form js-form-proccess ${styles.form}`}
          data-success-url={publicPath("/thank-you-form")}
          data-analytics-form-type="tasting"
        >
          <input type="hidden" name="tildaspec-formname" value="Contact Us" />
          <input type="hidden" name="product" value="Showroom tasting" />
          <input type="hidden" name="text" value={message} />
          <div className={`t-form__inputsbox ${styles.fields}`}>
            <label><span>Full name</span><input name="name" type="text" autoComplete="name" required /></label>
            <label><span>Company</span><input name="company" type="text" autoComplete="organization" /></label>
            <label><span>Email</span><input name="email" type="email" autoComplete="email" required /></label>
            <label><span>Phone / WhatsApp</span><input name="Phone" type="tel" autoComplete="tel" placeholder="+971" required /></label>
            <label>
              <span>Preferred date</span>
              <select name="visit-date" value={date} onChange={(event) => setDate(event.target.value)} required>
                <option value="" disabled>Choose a day</option>
                {days.map((day) => <option key={day.value} value={day.value}>{day.label}</option>)}
              </select>
              <span className={styles.hint}>Open Monday to Saturday. Closed on Sunday.</span>
            </label>
            <label>
              <span>Time</span>
              <select name="visit-time" value={time} onChange={(event) => setTime(event.target.value)}>
                {TIMES.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
            <label>
              <span>Guests</span>
              <select name="visit-guests" value={guests} onChange={(event) => setGuests(event.target.value)}>
                {["1", "2", "3", "4", "5", "6+"].map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
            <input type="hidden" name="country" value="United Arab Emirates" />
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
            <label className={styles.full}><span>Anything we should prepare?</span><textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Your venue, current menu, volumes." /></label>
            <div className={`js-errorbox-all t-form__errorbox-wrapper ${styles.full} ${styles.error}`} style={{ display: "none" }} role="alert"><span className="js-rule-error js-rule-error-all" /></div>
            <label className={`${styles.agreement} ${styles.full}`}><input name="privacy-consent" type="checkbox" value="yes" required /><span>I agree to the <SiteLink href="/privacy" className="ds-link">Privacy Policy</SiteLink>.</span></label>
            <button className={`${styles.submit} ${styles.full}`} type="submit">Book a tasting</button>
            <p className={`${styles.hint} ${styles.full}`}>We confirm the slot by phone or WhatsApp within one working day. Questions: <a href={COMPANY.whatsappHref} data-track="whatsapp">WhatsApp</a> or <a href={COMPANY.phoneHref} data-track="phone">{COMPANY.phone}</a>.</p>
          </div>
          <div className={`js-successbox t-form__successbox ${styles.success}`} style={{ display: "none" }} role="status">Thank you. We will confirm your tasting shortly.</div>
        </form>
      </div>
    </section>
  );
}
