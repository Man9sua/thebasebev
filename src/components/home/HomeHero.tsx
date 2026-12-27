"use client";

import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import styles from "./HomeRelaunch.module.css";

type Glass = { src: string; width: number; height: number; alt: string };
export type HeroSlide = {
  /** Key words drawn in Bold; the rest of the heading is Light, as the brand book sets. */
  strong?: readonly string[];
  key: string;
  eyebrow: string;
  heading: string;
  text: string;
  /** One figure from the bar: a dose, a time. Only where the text above it is not that figure already. */
  fact?: string;
  /** One quiet link to what the slide shows. The main button is the same on every slide. */
  link: { label: string; href: string };
  background: string;
  /** Text colour on the slide: white or Ink, by contrast with the line colour. */
  ink?: string;
  /** Full-width studio photo with room for text on the left; replaces the drink cutouts. */
  photo?: { src: string; phone: string; alt: string; floor: string; /** Pale veil under the text when the photo is busy there. */ wash?: boolean };
  glasses: readonly Glass[];
};

const INTERVAL = 6000;

// Brand book: text in Exo 2 Light, key words inside a phrase in Bold.
function withStrong(heading: string, strong: readonly string[] = []) {
  const words = strong.filter((word) => word && heading.includes(word));
  if (!words.length) return heading;
  const pattern = new RegExp(`(${words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`);
  return heading.split(pattern).map((part, index) => (words.includes(part) ? <b key={index}>{part}</b> : part));
}

export function HomeHero({ slides }: { slides: readonly HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  // Every slide sits in the track inside the viewport, so loading="lazy" did not
  // hold any of them back: 214 KB of slides nobody had reached yet. Images are
  // rendered for the slide on screen and the one after it, which the rotation
  // reaches in a few seconds, so the swap is still ready in time.
  const [reached, setReached] = useState(0);
  const [paused, setPaused] = useState(false);
  // paused is the hover and focus courtesy; stopped is the visitor's own decision,
  // and it holds. Anything that moves by itself for more than five seconds needs one.
  const [stopped, setStopped] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  useEffect(() => {
    if (paused || stopped) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((current) => (current + 1) % count);
    }, INTERVAL);
    return () => window.clearInterval(timer);
  }, [paused, stopped, count]);

  if (index > reached) setReached(index);
  const go = (next: number) => setIndex((next + count) % count);
  const onTouchStart = (event: TouchEvent) => { touchX.current = event.touches[0]?.clientX ?? null; };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touchX.current;
    touchX.current = null;
    const end = event.changedTouches[0]?.clientX;
    if (start === null || end === undefined || Math.abs(end - start) < 40) return;
    go(end < start ? index + 1 : index - 1);
  };

  return (
    <section
      className={styles.hero}
      aria-roledescription="carousel"
      aria-label="The Base ingredients"
      data-home-slider
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className={styles.heroFrame} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <div className={styles.heroTrack}>
          {slides.map((slide, slideIndex) => {
            const active = slideIndex === index;
            const loadImages = slideIndex <= reached + 1 // seen already, or next in the rotation
              || slideIndex === (index + count - 1) % count; // and the one a back tap shows
            const Heading = slideIndex === 0 ? "h1" : "h2";
            return (
              <div
                key={slide.key}
                className={[styles.heroSlide, slide.photo ? styles.heroPhotoSlide : "", slide.photo?.wash ? styles.heroWash : ""].filter(Boolean).join(" ")}
                style={{ background: slide.background, color: slide.ink ?? "#fff", "--slide-ink": slide.ink ?? "#fff", "--floor": slide.photo?.floor } as CSSProperties}
                role="group"
                aria-roledescription="slide"
                aria-label={`${slideIndex + 1} of ${count}: ${slide.eyebrow}`}
                aria-hidden={!active}
                inert={!active}
              >
                <div className={styles.heroCopy}>
                  <Heading className={styles.heroTitle}>{withStrong(slide.heading, slide.strong)}</Heading>
                  <p className={styles.heroText}>{slide.text}</p>
                  {slide.fact && <p className={styles.heroFacts}>{slide.fact}</p>}
                  <div className={styles.heroActions}>
                    <SiteLink href="/request-samples" className="ds-btn-primary" data-location="home_hero">Get free samples</SiteLink>
                    <SiteLink href={slide.link.href} className={styles.heroLink} data-not-a-button data-fab-avoid>{slide.link.label}</SiteLink>
                  </div>
                </div>
                {slide.photo && loadImages ? (
                  <picture className={styles.heroPhoto}>
                    <source media="(max-width: 767px)" srcSet={`${slide.photo.phone.replace(".webp", "-720.webp")} 720w, ${slide.photo.phone} 1000w`} sizes="100vw" width={1000} height={1000} />
                    <img src={slide.photo.src} alt={slide.photo.alt} width={2400} height={1350} loading={slideIndex === 0 ? "eager" : "lazy"} fetchPriority={slideIndex === 0 ? "high" : undefined} decoding="async" draggable={false} />
                  </picture>
                ) : null}
                {slide.photo || !loadImages ? null : <div className={styles.heroGlasses}>
                  {slide.glasses.map((glass, glassIndex) => (
                    // eslint-disable-next-line @next/next/no-img-element -- images ship pre-sized (unoptimized export)
                    <img
                      key={glass.src}
                      src={glass.src}
                      alt={glass.alt}
                      width={glass.width}
                      height={glass.height}
                      className={styles.heroGlass}
                      data-position={glassIndex}
                      loading={slideIndex === 0 ? "eager" : "lazy"}
                      fetchPriority={slideIndex === 0 && glassIndex === 1 ? "high" : undefined}
                      decoding="async"
                      draggable={false}
                    />
                  ))}
                </div>}
              </div>
            );
          })}
        </div>
        <div className={styles.heroNav}>
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.key}
              type="button"
              className={styles.heroDot}
              data-active={slideIndex === index || undefined}
              aria-label={`Show ${slide.eyebrow}`}
              aria-current={slideIndex === index || undefined}
              onClick={() => go(slideIndex)}
            />
          ))}
          <button
            type="button"
            className={styles.heroPause}
            aria-pressed={stopped}
            aria-label={stopped ? "Start the slideshow" : "Stop the slideshow"}
            onClick={() => setStopped((current) => !current)}
          >
            {stopped
              ? <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z" /></svg>
              : <svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1h2.5v8H2zM5.5 1H8v8H5.5z" /></svg>}
          </button>
        </div>
      </div>
    </section>
  );
}
