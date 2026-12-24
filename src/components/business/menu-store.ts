import { EXAMPLE, type MenuRow } from "./menu-check";

// The menu stays in this browser only, so an owner can come back to it. Nothing is sent to us.
const KEY = "tbb-menu-check";
let rows: readonly MenuRow[] | null = null;
const listeners = new Set<() => void>();
const TEXTS = ["id", "name", "price", "cost", "sold"] as const;

function read(): readonly MenuRow[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "null");
    if (Array.isArray(saved) && saved.length && saved.every((row) => row && TEXTS.every((key) => typeof row[key] === "string"))) return saved as MenuRow[];
  } catch { /* A private window or damaged data: start from the example. */ }
  return EXAMPLE;
}

export const menuRows = () => (rows ??= read());
export const exampleRows = () => EXAMPLE;
export function subscribeMenu(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function saveMenu(next: readonly MenuRow[]) {
  rows = next;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* Works without memory too. */ }
  listeners.forEach((listener) => listener());
}
