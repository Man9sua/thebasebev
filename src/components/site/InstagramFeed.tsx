"use client";

import { useEffect, useState } from "react";
import type { InstagramPost } from "@/lib/instagram";
import styles from "./InstagramFeed.module.css";

const PROFILE = "https://instagram.com/thebasebev/";

// "Follow us" row above the footer: the latest Instagram posts, each opening on
// Instagram. Pages are static, so the posts load after the page; with no posts
// (no token yet, Instagram down) the row stays hidden.
export function InstagramFeed() {
  const [posts, setPosts] = useState<InstagramPost[]>([]);

  useEffect(() => {
    let live = true;
    fetch("/api/instagram")
      .then((response) => (response.ok ? response.json() : { posts: [] }))
      .then((body: { posts?: InstagramPost[] }) => {
        if (live) setPosts(body.posts ?? []);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  // The slider arrows measure the row on resize; the posts arrive after they first did.
  useEffect(() => {
    if (posts.length) window.dispatchEvent(new Event("resize"));
  }, [posts.length]);

  return (
    <section className={styles.feed} hidden={!posts.length} aria-label="Instagram">
      <div className={styles.head}>
        <a className={styles.handle} href={PROFILE} target="_blank" rel="noreferrer noopener">@thebasebev</a>
        <a className={styles.icon} href={PROFILE} target="_blank" rel="noreferrer noopener" aria-label="Instagram">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.7" r="0.8" fill="currentColor" stroke="none" />
          </svg>
        </a>
      </div>
      <div className={styles.holder}>
        <ul className={styles.row} data-slider>
          {posts.map((post) => (
            <li key={post.id} className={styles.item}>
              <a href={post.permalink} target="_blank" rel="noreferrer noopener" className={styles.tile}>
                {/* eslint-disable-next-line @next/next/no-img-element -- served by our own proxy route */}
                <img src={`/api/instagram/image/${post.id}`} alt={post.alt} loading="lazy" decoding="async" width={320} height={320} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
