import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import biz from "@/components/business/Business.module.css";
import { RequestForm } from "@/components/growth/RequestForm";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { TRADE_SHOWS, TRADE_SHOW_PHOTOS } from "@/data/trade-shows";

// Where buyers met us: the shows, photos from the stands, and a way to book a meeting at the next one.
// Facts only: we say where we exhibited and what happened at the stand, not that we won anything.
export function ExhibitionsPage() {
  return (
    <main id="main" className={`${base.page} ${shared.page}`}>
      <section className={`${shared.section} ${shared.first}`} aria-labelledby="ex-title">
        <div className={shared.head}>
          <h1 id="ex-title">The Base at trade shows</h1>
          <p>We bring a working bar to every stand. Buyers taste the drinks made on our bases, talk to the technologists and leave with samples and recipes.</p>
          <a href="#ex-form" className={`${base.act} ${base.dark}`}>Meet us at the next show</a>
        </div>
      </section>

      <section className={shared.section} aria-labelledby="ex-photos">
        <div className={shared.head}><h2 id="ex-photos">From our stands</h2></div>
        <div className={`${biz.shots} ${biz.tall}`}>
          {TRADE_SHOW_PHOTOS.map((photo) => (
            <SiteLink key={photo.file} href={photo.href} className={biz.photoLink}>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized photo */}
                <img src={`/images/story/${photo.file}-1200.webp`} srcSet={`/images/story/${photo.file}-640.webp 640w, /images/story/${photo.file}-1200.webp 1200w`} sizes="(max-width: 899px) 50vw, 30vw" width={1200} height={1600} alt={photo.alt} loading="lazy" decoding="async" />
                <figcaption>{photo.caption}<span className={biz.photoMore}>{photo.more}</span></figcaption>
              </figure>
            </SiteLink>
          ))}
        </div>
      </section>

      <section className={shared.section} aria-labelledby="ex-shows">
        <div className={shared.head}><h2 id="ex-shows">Where we exhibited</h2></div>
        <div className={base.cards}>
          {TRADE_SHOWS.map((show) => <article key={show.name}><h3>{show.name}</h3><p><strong>{show.place}.</strong> {show.what}</p></article>)}
        </div>
      </section>

      <section className={`${shared.section} ${shared.apply}`} id="ex-form" aria-labelledby="ex-form-title">
        <div className={shared.head}>
          <h2 id="ex-form-title">Book a meeting at the next show</h2>
          <p>Tell us which show you are going to and what you want to taste. We reply with the stand number and a time. Between shows, taste everything at our Al Quoz showroom, {SITE_FACTS.showroom.hoursSentence}.</p>
          <SiteLink href="/showroom" className={base.more}>Visit the showroom</SiteLink>
        </div>
        <RequestForm
          id="form-trade-show"
          request="Meeting at a trade show"
          detailsLabel="Which show, and what you want to taste"
          button="Book a meeting"
          done="Thank you. We will reply with the stand and a time."
        />
      </section>
    </main>
  );
}
