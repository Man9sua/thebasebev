"use client";

import { useEffect, useRef, useState } from "react";

// New Year salute over the top of the page, like Threads: about 4 seconds, once per visit,
// only from 31 December to 3 January (Dubai time). It never takes clicks and is skipped
// when the visitor asks for less motion.
const DURATION_MS = 4200;
const COLOURS = ["#e3141b", "#ffffff", "#ff6b6b", "#f2c14e"];
const SEEN_KEY = "tbb-fireworks-2027";

export function inNewYearWindow(now = new Date()) {
  const dubai = new Date(now.getTime() + 4 * 60 * 60 * 1000);
  const month = dubai.getUTCMonth();
  const day = dubai.getUTCDate();
  return (month === 11 && day === 31) || (month === 0 && day <= 3);
}

type Spark = { x: number; y: number; vx: number; vy: number; life: number; colour: string };

export function NewYearFireworks() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!inNewYearWindow() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch { /* storage blocked: show it anyway */ }
    setOn(true);
  }, []);

  useEffect(() => {
    const node = canvas.current;
    const ctx = node?.getContext("2d");
    if (!on || !node || !ctx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = Math.min(window.innerHeight * 0.6, 520);
    node.width = width * ratio;
    node.height = height * ratio;
    ctx.scale(ratio, ratio);

    const sparks: Spark[] = [];
    const burst = (x: number, y: number) => {
      const colour = COLOURS[Math.floor(Math.random() * COLOURS.length)];
      const count = width < 700 ? 36 : 56;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        const speed = 1.6 + Math.random() * 2.6;
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, colour });
      }
    };

    const started = performance.now();
    let nextBurst = 0;
    let frame = 0;
    const tick = (now: number) => {
      const t = now - started;
      if (t < DURATION_MS - 1200 && t >= nextBurst) {
        burst(width * (0.12 + Math.random() * 0.76), height * (0.18 + Math.random() * 0.4));
        nextBurst = t + 260 + Math.random() * 260;
      }
      ctx.clearRect(0, 0, width, height);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.vx *= 0.97; s.vy = s.vy * 0.97 + 0.045;
        s.x += s.vx; s.y += s.vy; s.life -= 0.012;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.colour;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (t < DURATION_MS || sparks.length) frame = requestAnimationFrame(tick);
      else setOn(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [on]);

  if (!on) return null;
  return <canvas ref={canvas} aria-hidden="true" style={{ position: "fixed", top: 0, left: 0, width: "100vw", height: "min(60vh, 520px)", zIndex: 110, pointerEvents: "none" }} />;
}
