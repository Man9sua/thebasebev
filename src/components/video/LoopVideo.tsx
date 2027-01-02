"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./LoopVideo.module.css";

type Props = { file: string; pauseLabel: string; playLabel: string };

/**
 * A silent loop that downloads and plays only while it is on screen. The reader can stop it,
 * and a stopped video stays stopped. With reduced motion it waits for a tap.
 */
export function LoopVideo({ file, pauseLabel, playLabel }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || typeof IntersectionObserver === "undefined") return;
    stopped.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
      // Low power mode on iPhone refuses autoplay: the picture and the play button stay.
      else if (!stopped.current) video.play().catch(() => {});
    }, { threshold: 0.35 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    stopped.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <div className={styles.frame}>
      <video
        ref={ref}
        src={`/videos/${file}.mp4`}
        poster={`/videos/${file}.webp`}
        width={720}
        height={900}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button type="button" className={styles.toggle} onClick={toggle} aria-label={playing ? pauseLabel : playLabel}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          {playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}
        </svg>
      </button>
    </div>
  );
}
