"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { RecipeCardData } from "@/lib/recipes";
import { RecipeCard } from "./RecipeCard";
import { SlidersHorizontal } from "@/components/site/Icons";
import styles from "./Recipes.module.css";

type Option = { value: string; label: string };
type Groups = { line: Option[]; temp: Option[]; type: Option[]; season: Option[] };
type State = { line: string[]; temp: string[]; type: string[]; season: string[]; dairy: boolean; sugar: boolean; q: string };

const PAGE = 24;
const EMPTY: State = { line: [], temp: [], type: [], season: [], dairy: false, sugar: false, q: "" };
const LIST_KEYS = ["line", "temp", "type", "season"] as const;

function readState(): State {
  const params = new URLSearchParams(window.location.search);
  const list = (key: string) => (params.get(key) ?? "").split(",").filter(Boolean);
  return {
    line: list("line"), temp: list("temp"), type: list("type"), season: list("season"),
    dairy: params.get("dairy_free") === "1", sugar: params.get("sugar_free") === "1", q: params.get("q") ?? "",
  };
}

function toQuery(state: State) {
  const params = new URLSearchParams();
  for (const key of LIST_KEYS) if (state[key].length) params.set(key, state[key].join(","));
  if (state.dairy) params.set("dairy_free", "1");
  if (state.sugar) params.set("sugar_free", "1");
  if (state.q.trim()) params.set("q", state.q.trim());
  const query = params.toString().replace(/%2C/g, ",");
  return query ? `?${query}` : "";
}

function isActive(state: State) {
  return LIST_KEYS.some((key) => state[key].length > 0) || state.dairy || state.sugar || state.q.trim() !== "";
}

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };
function track(event: string, data: Record<string, unknown>) {
  const target = window as DataLayerWindow;
  target.dataLayer = target.dataLayer ?? [];
  target.dataLayer.push({ event, ...data });
}

// Filter combinations stay out of search; only the plain list is indexable.
function setNoindex(active: boolean) {
  const existing = document.head.querySelector('meta[name="robots"][data-recipe-filter]');
  if (active && !existing) {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, follow";
    meta.dataset.recipeFilter = "1";
    document.head.appendChild(meta);
  } else if (!active && existing) existing.remove();
}

// Quick chips under the search (like the blog). Each maps onto the full filters.
type Quick = { label: string; on: (state: State) => boolean; toggle: (state: State) => State };
const listToggle = (list: string[], values: string[]) => values.every((value) => list.includes(value)) ? list.filter((item) => !values.includes(item)) : [...new Set([...list, ...values])];
const QUICK: Quick[] = [
  { label: "Hot", on: (s) => s.temp.includes("hot"), toggle: (s) => ({ ...s, temp: listToggle(s.temp, ["hot"]) }) },
  { label: "Iced", on: (s) => s.temp.includes("cold"), toggle: (s) => ({ ...s, temp: listToggle(s.temp, ["cold"]) }) },
  { label: "Matcha", on: (s) => s.type.includes("matcha"), toggle: (s) => ({ ...s, type: listToggle(s.type, ["matcha"]) }) },
  { label: "Chocolate", on: (s) => s.type.includes("hot_chocolate"), toggle: (s) => ({ ...s, type: listToggle(s.type, ["hot_chocolate"]) }) },
  { label: "Tea", on: (s) => s.type.includes("iced_tea") && s.type.includes("chai"), toggle: (s) => ({ ...s, type: listToggle(s.type, ["iced_tea", "chai"]) }) },
  { label: "Cold Foam", on: (s) => s.line.includes("topping"), toggle: (s) => ({ ...s, line: listToggle(s.line, ["topping"]) }) },
  { label: "Dairy free", on: (s) => s.dairy, toggle: (s) => ({ ...s, dairy: !s.dairy }) },
  { label: "Sugar free", on: (s) => s.sugar, toggle: (s) => ({ ...s, sugar: !s.sugar }) },
];

function matches(card: RecipeCardData, state: State) {
  const q = state.q.trim().toLowerCase();
  return (!state.line.length || state.line.includes(card.line)) &&
    (!state.temp.length || state.temp.includes(card.temperature)) &&
    (!state.type.length || state.type.includes(card.drinkType)) &&
    (!state.season.length || card.season.some((season) => state.season.includes(season))) &&
    (!state.dairy || card.dairyFree) &&
    (!state.sugar || card.sugarFree) &&
    (!q || card.title.toLowerCase().includes(q));
}

function selectedCount(state: State) {
  return LIST_KEYS.reduce((sum, key) => sum + state[key].length, 0) + Number(state.dairy) + Number(state.sugar);
}

export function RecipeBrowser({ cards, groups }: { cards: RecipeCardData[]; groups: Groups }) {
  const [state, setState] = useState<State>(EMPTY);
  const [shown, setShown] = useState(PAGE);
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    const sync = () => { setState(readState()); setShown(PAGE); };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  useEffect(() => setNoindex(isActive(state)), [state]);

  const update = useCallback((next: State, filter?: { name: string; value: string }) => {
    setState(next);
    setShown(PAGE);
    window.history.pushState(null, "", `${window.location.pathname}${toQuery(next)}`);
    if (filter) track("recipe_filter", { filter_name: filter.name, filter_value: filter.value });
  }, []);

  const toggle = (key: (typeof LIST_KEYS)[number], value: string) => {
    const list = state[key].includes(value) ? state[key].filter((item) => item !== value) : [...state[key], value];
    update({ ...state, [key]: list }, { name: key, value });
  };

  const results = useMemo(() => cards.filter((card) => matches(card, state)), [cards, state]);
  // Quick chips with no recipes stay hidden until such recipes exist.
  const quick = useMemo(() => QUICK.filter((chip) => cards.some((card) => matches(card, chip.toggle(EMPTY)))), [cards]);

  const active = isActive(state);
  const reset = () => update(EMPTY, { name: "reset", value: "all" });

  const group = (key: (typeof LIST_KEYS)[number], title: string, options: Option[]) => options.length > 0 && (
    <fieldset className={styles.group}>
      <legend>{title}</legend>
      <div className={styles.chips}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={styles.chip}
            aria-pressed={state[key].includes(option.value)}
            onClick={() => toggle(key, option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div className={styles.browser}>
      <div className={styles.toolbar}>
        <label className={styles.search}>
          <span className={styles.visuallyHidden}>Search recipes</span>
          <input
            type="search"
            placeholder="Search recipes"
            value={state.q}
            onChange={(event) => update({ ...state, q: event.target.value })}
          />
        </label>
      </div>
      <div className={`${styles.quick} ds-chip-row`} role="group" aria-label="Quick filters">
        <button type="button" aria-pressed={selectedCount(state) === 0} onClick={() => update({ ...EMPTY, q: state.q }, { name: "quick", value: "all" })}>All</button>
        {quick.map((chip) => (
          <button key={chip.label} type="button" aria-pressed={chip.on(state)} onClick={() => update(chip.toggle(state), { name: "quick", value: chip.label })}>{chip.label}</button>
        ))}
        <button type="button" className={styles.filterButton} onClick={() => setSheet(true)} aria-expanded={sheet} aria-controls="recipe-filters" aria-label={`All filters${selectedCount(state) ? `, ${selectedCount(state)} selected` : ""}`}>
          <SlidersHorizontal size={18} />
          {selectedCount(state) > 0 && <span className={styles.filterCount}>{selectedCount(state)}</span>}
        </button>
      </div>

      <div className={styles.layout}>
        <div id="recipe-filters" className={`${styles.filters} ${sheet ? styles.filtersOpen : ""}`} role="group" aria-label="Recipe filters">
          <div className={styles.sheetHead}>
            <strong>Filters</strong>
            <button type="button" onClick={() => setSheet(false)}>Done</button>
          </div>
          {group("line", "Product line", groups.line)}
          {group("temp", "Temperature", groups.temp)}
          {group("type", "Drink type", groups.type)}
          {group("season", "Season", groups.season)}
          <fieldset className={styles.group}>
            <legend>Diet</legend>
            <label className={styles.switch}>
              <input type="checkbox" checked={state.dairy} onChange={() => update({ ...state, dairy: !state.dairy }, { name: "dairy_free", value: String(!state.dairy) })} />
              Dairy free
            </label>
            <label className={styles.switch}>
              <input type="checkbox" checked={state.sugar} onChange={() => update({ ...state, sugar: !state.sugar }, { name: "sugar_free", value: String(!state.sugar) })} />
              Sugar free
            </label>
          </fieldset>
        </div>
        {sheet && <button type="button" className={styles.scrim} aria-label="Close filters" onClick={() => setSheet(false)} />}

        <div>
          <div className={styles.count}>
            <span aria-live="polite">{results.length} {results.length === 1 ? "recipe" : "recipes"}</span>
            {active && <button type="button" className={styles.reset} onClick={reset}>Reset filters</button>}
          </div>
          {results.length ? (
            <>
              <ul className={styles.grid}>
                {results.slice(0, shown).map((card) => <li key={card.slug}><RecipeCard card={card} /></li>)}
              </ul>
              {results.length > shown && (
                <button type="button" className={styles.more} onClick={() => setShown((value) => value + PAGE)}>Load more</button>
              )}
            </>
          ) : (
            <div className={styles.empty}>
              <p>No recipes yet for this filter</p>
              <button type="button" className={styles.reset} onClick={reset}>Reset filters</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
