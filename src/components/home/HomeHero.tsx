"use client";

import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { WhatsAppIcon } from "@/components/site/Icons";
import styles from "./HomeRelaunch.module.css";

type Glass = { src: string; width: number; height: number; alt: string };
export type HeroSlide = {
  key: string;
  eyebrow: string;
  heading: string;
  text: string;
  shopHref: string;
  background: string;
  /** Text colour on the slide: white or Ink, by contrast with the line colour. */
  ink?: string;
  glasses: readonly Glass[];
};

const INTERVAL = 6000;
const FACTS_LINE = `${SITE_FACTS.flavoursLabel}, ${SITE_FACTS.productLines} lines, ${SITE_FACTS.minimumOrder.toLowerCase()}`;

function whatsappHref(topic: string) {
  const text = `Hello The Base, I would like to know more about ${topic.toLowerCase()}.\nhttps://thebasebev.com/ae?utm_source=whatsapp&utm_medium=home_hero`;
  return `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(text)}`;
}

export function HomeHero({ slides }: { slides: readonly HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setIndex((current) => (current + 1) % count);
    }, INTERVAL);
    return () => window.clearInterval(timer);
  }, [paused, count]);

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
        <div className={styles.heroTrack} style={{ transform: `translateX(${-index * 100}%)` }}>
          {slides.map((slide, slideIndex) => {
            const active = slideIndex === index;
            const Heading = slideIndex === 0 ? "h1" : "h2";
            return (
              <div
                key={slide.key}
                className={styles.heroSlide}
                style={{ background: slide.background, color: slide.ink ?? "#fff", "--slide-ink": slide.ink ?? "#fff" } as CSSProperties}
                role="group"
                aria-roledescription="slide"
                aria-label={`${slideIndex + 1} of ${count}: ${slide.eyebrow}`}
                aria-hidden={!active}
                inert={!active}
              >
                <div className={styles.heroCopy}>
                  <p className={styles.heroEyebrow}>{slide.eyebrow}</p>
                  <Heading className={styles.heroTitle}>{slide.heading}</Heading>
                  <p className={styles.heroText}>{slide.text}</p>
                  <p className={styles.heroFacts}>{FACTS_LINE}</p>
                  <div className={styles.heroActions}>
                    <SiteLink href={slide.shopHref} className="ds-btn-primary">Shop ingredients</SiteLink>
                    <a href={whatsappHref(slide.eyebrow)} className="ds-btn-secondary" target="_blank" rel="noopener noreferrer" data-location="home_hero">
                      <WhatsAppIcon /> <span className={styles.longLabel}>Ask on</span> WhatsApp
                    </a>
                  </div>
                </div>
                <div className={styles.heroGlasses}>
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
                </div>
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
        </div>
      </div>
    </section>
  );
}
