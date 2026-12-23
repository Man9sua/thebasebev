// Third-party scripts (GTM, the Odoo chat bubble) load after the visitor's
// first interaction or after 3 s, whichever comes first, so they never compete
// with the page's own JS in the first paint.
const LOAD_DELAY_MS = 3000;
const INTERACTION_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"] as const;

/** Runs `load` once, on the first interaction or after 3 s. Returns a cancel function. */
export function whenIdle(load: () => void): () => void {
  let done = false;
  const stop = () => {
    done = true;
    window.clearTimeout(timer);
    INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, run));
  };
  const run = () => {
    if (done) return;
    stop();
    load();
  };
  const timer = window.setTimeout(run, LOAD_DELAY_MS);
  INTERACTION_EVENTS.forEach((type) => window.addEventListener(type, run, { once: true, passive: true }));
  return stop;
}
