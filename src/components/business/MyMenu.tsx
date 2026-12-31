"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import base from "@/components/about/AboutPage.module.css";
import { SiteLink } from "@/components/site/SiteLink";
import { SITE_FACTS } from "@/content/site-facts";
import { baseCost, buildMenu, canMake, costLabel, inCup, missingFor, nextDrink, withVatFils, SIZES, COLOURS, EMPTY_MENU, readMenu, TEMPLATES, TOOLS, writeMenu, type Kind, type MenuDrink, type MenuState, type Mood, type Template, type Tool } from "@/lib/my-menu";
import styles from "./MyMenu.module.css";
import { drawStory } from "./story-image";

const LOGO_KEY = "tb_menu_logo";
const TEMPLATE_NAMES: Record<Template, string> = { clean: "Light", dark: "Dark", colour: "Your colour" };
const COLOUR_NAMES = ["Black", "Red", "Green", "Blue", "Brown", "Purple"];
const KINDS: readonly { kind: Kind; label: string }[] = [{ kind: "hot", label: "A hot one" }, { kind: "iced", label: "An iced one" }, { kind: "blended", label: "A blended one" }];
const MOODS: readonly { mood: Mood; label: string }[] = [{ mood: "any", label: "Build a menu for me" }, { mood: "hot", label: "Hot menu" }, { mood: "cold", label: "Iced menu" }];

/** A picture of any size becomes a small PNG that fits a card and a browser's storage. */
function shrink(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const scale = Math.min(1, 320 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(image.src);
      resolve(canvas.toDataURL("image/png"));
    };
    image.onerror = reject;
    image.src = URL.createObjectURL(file);
  });
}

/**
 * A café builds its own drinks menu: says what stands on the bar, picks or shuffles the drinks,
 * puts its name, logo and colour on the cards, prints them and sends the menu to the team as a link.
 * The menu lives in the link (after #) and the logo in the browser. Nothing is sent to a server.
 */
export function MyMenu({ drinks }: { drinks: readonly MenuDrink[] }) {
  const [menu, setMenu] = useState<MenuState>(EMPTY_MENU);
  const [logo, setLogo] = useState("");
  const [note, setNote] = useState("");
  const [one, setOne] = useState<string | null>(null);
  const [costs, setCosts] = useState(false);
  const [price, setPrice] = useState("");
  const loaded = useRef(false);
  const change = (patch: Partial<MenuState>) => setMenu((now) => ({ ...now, ...patch }));

  // A shared link opens with its menu. The logo comes back only in the browser it was added in.
  useEffect(() => {
    queueMicrotask(() => {
      if (window.location.hash.length > 1) setMenu(readMenu(window.location.hash, drinks));
      try { setLogo(window.localStorage.getItem(LOGO_KEY) ?? ""); } catch { /* private mode: no logo kept */ }
      loaded.current = true;
    });
  }, [drinks]);

  const link = writeMenu(menu, drinks);
  useEffect(() => {
    if (loaded.current) window.history.replaceState(null, "", link ? `#${link}` : window.location.pathname);
  }, [link]);

  const lines = [...new Set(drinks.map((drink) => drink.line))];
  const possible = drinks.filter((drink) => canMake(drink, menu.have));
  const cards = drinks.filter((drink) => menu.picked.includes(drink.id));
  const bases = [...new Set(cards.flatMap((drink) => [drink.line, ...(drink.also ?? [])]))];
  const toggle = (id: string) => change({ picked: menu.picked.includes(id) ? menu.picked.filter((item) => item !== id) : [...menu.picked, id] });
  const toggleTool = (tool: Tool) => {
    const have = menu.have.includes(tool) ? menu.have.filter((item) => item !== tool) : [...menu.have, tool];
    // A drink the bar can no longer make leaves the menu together with its machine.
    change({ have, picked: menu.picked.filter((id) => canMake(drinks.find((drink) => drink.id === id)!, have)) });
  };
  // One drink for someone in a hurry: a kind, and the first recipe the bar can make. Pressed again, the next one.
  function pickOne(kind: Kind) {
    const next = nextDrink(drinks, menu.have, kind, one);
    setOne(next);
    setNote(next ? "" : "No drink of this kind with the equipment you ticked.");
  }
  const single = drinks.find((drink) => drink.id === one);
  const shuffle = (mood: Mood) => { change({ picked: buildMenu(drinks, menu.have, mood) }); setNote(""); };

  async function addLogo(file: File | undefined) {
    if (!file) return;
    try {
      const picture = await shrink(file);
      setLogo(picture);
      try { window.localStorage.setItem(LOGO_KEY, picture); } catch { /* shown now, not kept */ }
    } catch { setNote("This picture did not open. Try a PNG or JPG."); }
  }
  function removeLogo() {
    setLogo("");
    try { window.localStorage.removeItem(LOGO_KEY); } catch { /* nothing was kept */ }
  }

  // One card as a picture for Stories. A phone opens its share sheet, a computer saves the file.
  async function story(drink: MenuDrink) {
    const cup = inCup(drink, menu.size);
    const picture = await drawStory({ cafe: menu.cafe.trim(), logo, name: drink.name, serve: cup.serve, rows: cup.rows, method: drink.method, template: menu.template, colour: COLOURS[menu.colour] });
    if (!picture) { setNote("This browser could not draw the picture."); return; }
    const file = new File([picture], `${drink.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`, { type: "image/png" });
    if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); } catch { /* the visitor closed the share sheet */ }
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    URL.revokeObjectURL(link.href);
  }
  const menuPrice = Number(price.replace(",", "."));

  const address = () => `${window.location.origin}${window.location.pathname}#${link}`;
  async function copy() {
    try { await navigator.clipboard.writeText(address()); setNote("Link copied. Whoever opens it sees this menu."); } catch { setNote(address()); }
  }
  const sendToTeam = () => window.open(`https://wa.me/?text=${encodeURIComponent(`${menu.cafe.trim() || "Our"} drinks menu, recipe cards with doses: ${address()}`)}`, "_blank", "noopener");
  const samples = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`Hello The Base, I built a menu with these bases: ${bases.join(", ")}. Please send samples.`)}`;
  const look = { "--menu-colour": COLOURS[menu.colour] } as CSSProperties;

  return (
    <main id="main" className={`${base.page} ${styles.page}`}>
      <div className={styles.choose}>
        <h1>Build your drinks menu</h1>
        <p>Choose the equipment on your bar, pick the drinks or let us shuffle them. You get recipe cards with your name and logo, ready to print and to send to your team.</p>

        <section className={styles.step} aria-labelledby="menu-tools">
          <h2 id="menu-tools">1. What is on your bar</h2>
          {/* Machines on one row, what is bought for a recipe on the next: the rows never reflow when the font arrives. */}
          {[TOOLS.filter((tool) => tool.id !== "pantry"), TOOLS.filter((tool) => tool.id === "pantry")].map((row) => (
            <div key={row[0].id} className={styles.chips}>
              {row.map((tool) => (
                <label key={tool.id}><input name="equipment" type="checkbox" checked={menu.have.includes(tool.id)} onChange={() => toggleTool(tool.id)} /><span>{tool.name}</span></label>
              ))}
            </div>
          ))}
          <p className={styles.hint} aria-live="polite">You can make {possible.length} of {drinks.length} drinks. A spoon and hot water are enough for {drinks.filter((drink) => drink.tools.length === 0).length} of them.</p>
        </section>

        <section className={styles.step} aria-labelledby="menu-drinks">
          <h2 id="menu-drinks">2. Your drinks</h2>
          <div className={styles.shuffle}>
            {MOODS.map(({ mood, label }, index) => (
              <button key={mood} type="button" className={`${base.act} ${index ? base.light : base.dark}`} disabled={!possible.length} onClick={() => shuffle(mood)} data-track="menu_shuffle">{label}</button>
            ))}
            {cards.length > 0 && <button type="button" className={styles.clear} onClick={() => change({ picked: [] })}>Clear</button>}
          </div>
          <p className={styles.hint}>Not the right mix? Press again, or tick the drinks yourself.</p>
          <div className={styles.shuffle}>
            <span>Need only one drink?</span>
            {KINDS.map(({ kind, label }) => <button key={kind} type="button" className={`${base.act} ${base.light}`} onClick={() => pickOne(kind)} data-track="menu_one">{label}</button>)}
          </div>
          {single && (
            <div className={`${styles.cards} ${styles.single}`} aria-live="polite">
              <article>
                <h3>{single.name}</h3>
                <p>{single.line}, {single.serve.toLowerCase()}</p>
                <dl>{single.rows.map(([item, dose]) => <div key={item}><dt>{item}</dt><dd>{dose}</dd></div>)}</dl>
                <p>{single.method}</p>
                <button type="button" className={styles.clear} disabled={menu.picked.includes(single.id)} onClick={() => toggle(single.id)}>{menu.picked.includes(single.id) ? "In your menu" : "Add to my menu"}</button>
              </article>
            </div>
          )}
          <div className={styles.lines}>
            {/* One collapsible block per line: the full list was a very long scroll on a phone.
                The first line is open; the others show how many drinks are ticked. */}
            {lines.map((line, lineIndex) => {
              const ofLine = drinks.filter((drink) => drink.line === line);
              const ticked = ofLine.filter((drink) => menu.picked.includes(drink.id)).length;
              return (
              <details key={line} className={styles.lineGroup} open={lineIndex === 0}>
                <summary>
                  <span className={styles.lineName}>{line}</span>
                  <span className={styles.lineCount}>{ticked ? `${ticked} of ${ofLine.length} picked` : `${ofLine.length} drinks`}</span>
                </summary>
              <fieldset>
                <legend className="tbb-visually-hidden">{line}</legend>
                {ofLine.map((drink) => {
                  const able = canMake(drink, menu.have);
                  return (
                    <label key={drink.id} className={able ? undefined : styles.off}>
                      <input name="drink" type="checkbox" checked={menu.picked.includes(drink.id)} disabled={!able} onChange={() => toggle(drink.id)} />
                      <span>{drink.name}<small>{able ? drink.serve : `Needs: ${missingFor(drink, menu.have).join(", ")}`}</small></span>
                    </label>
                  );
                })}
              </fieldset>
              </details>
              );
            })}
          </div>
        </section>

        <section className={styles.step} aria-labelledby="menu-cup">
          <h2 id="menu-cup">3. Your cup</h2>
          <fieldset className={styles.pick}>
            <legend>Cup size</legend>
            <label><input type="radio" name="menu-size" checked={menu.size === 0} onChange={() => change({ size: 0 })} /><span>As tested</span></label>
            {SIZES.map((size) => <label key={size}><input type="radio" name="menu-size" checked={menu.size === size} onChange={() => change({ size })} /><span>{size} oz</span></label>)}
          </fieldset>
          <p className={styles.hint}>Doses are recalculated in proportion from the cup the recipe was tested in. Taste one cup before you print. Standard doses for each base are in the <SiteLink href="/barista-guide" className="ds-link">barista guide</SiteLink>.</p>
          <label className={styles.check}><input name="show-costs" type="checkbox" checked={costs} onChange={(event) => setCosts(event.target.checked)} /><span>Show what the base costs in each cup. For the owner, not for the bar.</span></label>
          {costs && <label className={styles.cafe}><span>Your menu price for a drink, AED</span><input name="menu-price" type="text" inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} /></label>}
        </section>

        <section className={styles.step} aria-labelledby="menu-brand">
          <h2 id="menu-brand">4. Your name on the cards</h2>
          <div className={styles.brand}>
            <label className={styles.cafe}><span>Name of your café</span><input name="cafe-name" type="text" autoComplete="organization" maxLength={60} value={menu.cafe} onChange={(event) => change({ cafe: event.target.value })} /></label>
            <div className={styles.logo}>
              <span>Logo</span>
              <div>
                <label className={`${base.act} ${base.light}`}>{logo ? "Change the logo" : "Add your logo"}<input name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(event) => { void addLogo(event.target.files?.[0]); event.target.value = ""; }} /></label>
                {logo && <button type="button" className={styles.clear} onClick={removeLogo}>Remove</button>}
              </div>
              <small>It stays in this browser. We do not upload it.</small>
            </div>
            <fieldset className={styles.pick}>
              <legend>Card style</legend>
              {TEMPLATES.map((template) => (
                <label key={template}><input type="radio" name="menu-template" checked={menu.template === template} onChange={() => change({ template })} /><span>{TEMPLATE_NAMES[template]}</span></label>
              ))}
            </fieldset>
            <fieldset className={`${styles.pick} ${styles.swatches}`}>
              <legend>Colour</legend>
              {COLOURS.map((colour, index) => (
                <label key={colour}><input type="radio" name="menu-colour" checked={menu.colour === index} onChange={() => change({ colour: index })} /><span style={{ background: colour }}><i>{COLOUR_NAMES[index]}</i></span></label>
              ))}
            </fieldset>
          </div>
        </section>

        <div className={styles.actions}>
          <button type="button" className={`${base.act} ${base.dark}`} onClick={() => window.print()} disabled={!cards.length} data-track="menu_print">{cards.length ? `Print or save as PDF, ${cards.length} ${cards.length === 1 ? "card" : "cards"}` : "Print or save as PDF"}</button>
          <button type="button" className={`${base.act} ${base.light}`} onClick={sendToTeam} disabled={!cards.length} data-track="menu_share">Send to your team on WhatsApp</button>
          <button type="button" className={`${base.act} ${base.light}`} onClick={() => void copy()} disabled={!cards.length} data-track="menu_share">Copy the link</button>
        </div>
        {cards.length === 0 && <p className={styles.hint}>Pick at least one drink in step 2 and the buttons turn on.</p>}
        <p className={styles.hint} role="status">{note}</p>
        {cards.length > 0 && (
          <p className={styles.next}>
            This menu runs on {bases.length} {bases.length === 1 ? "base" : "bases"}: {bases.join(", ")}.{" "}
            <a href={samples} target="_blank" rel="noopener noreferrer" className="ds-link" data-track="whatsapp">Ask for free samples of them</a>
          </p>
        )}
        {cards.length === 0 && <SiteLink href="/request-samples" className={base.more}>Get free samples of the bases</SiteLink>}
      </div>

      {cards.length > 0 && (
        <section className={`${styles.sheet} ${styles[menu.template]}`} style={look} aria-label="Your cards">
          {(logo || menu.cafe.trim()) && (
            <div className={styles.head}>
              {/* eslint-disable-next-line @next/next/no-img-element -- the visitor's own logo, held in this browser as a data URL */}
              {logo && <img src={logo} alt={menu.cafe.trim() ? `${menu.cafe.trim()} logo` : "Your logo"} />}
              {menu.cafe.trim() && <h2>{menu.cafe.trim()}</h2>}
            </div>
          )}
          <div className={styles.cards}>
            {cards.map((drink) => {
              const cup = inCup(drink, menu.size);
              const cost = costs ? baseCost(drink, menu.size) : null;
              return (
                <article key={drink.id}>
                  <h3>{drink.name}</h3>
                  <p>{cup.serve}</p>
                  <dl>{cup.rows.map(([item, dose]) => <div key={item}><dt>{item}</dt><dd>{dose}</dd></div>)}</dl>
                  <p>{drink.method}</p>
                  {cost !== null && <p className={styles.cost}>Base in this cup: {costLabel(cost)}{menuPrice > 0 ? `, ${Math.round(withVatFils(cost) / menuPrice)}% of your price` : ""}</p>}
                  <button type="button" className={styles.story} onClick={() => void story(drink)} data-track="menu_story">Save for Stories</button>
                </article>
              );
            })}
          </div>
          <p className={styles.made}>Recipes by The Base, thebasebev.com</p>
        </section>
      )}
    </main>
  );
}
