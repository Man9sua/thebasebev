// One drink as a 1080 x 1920 picture for Stories, drawn in the browser. Nothing is uploaded.
export type StoryCard = { cafe: string; logo: string; name: string; serve: string; rows: readonly (readonly [string, string])[]; method: string; template: "clean" | "dark" | "colour"; colour: string };

const WIDTH = 1080;
const HEIGHT = 1920;
const EDGE = 96;

function lines(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) { out.push(line); line = word; } else line = next;
  }
  if (line) out.push(line);
  return out;
}

const load = (source: string) => new Promise<HTMLImageElement | null>((resolve) => {
  if (!source) return resolve(null);
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = source;
});

export async function drawStory(card: StoryCard): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const family = getComputedStyle(document.body).fontFamily;
  await document.fonts.ready;
  const dark = card.template === "dark";
  const band = card.template === "colour";
  const ink = dark ? "#ffffff" : "#111111";
  const soft = dark ? "#cfcac6" : "#5d5653";
  const type = (weight: number, size: number) => { ctx.font = `${weight} ${size}px ${family}`; };

  ctx.fillStyle = dark ? "#141414" : "#f6f3ef";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  // Stories cover the top and the bottom with their own controls: the card keeps clear of both.
  let y = 250;

  const logo = await load(card.logo);
  if (logo) {
    const height = 120;
    const width = Math.min(360, (logo.width / logo.height) * height);
    ctx.drawImage(logo, EDGE, y, width, height);
    y += height + 36;
  }
  if (card.cafe) { type(600, 44); ctx.fillStyle = soft; ctx.fillText(card.cafe, EDGE, y + 40); y += 84; }
  y += 40;

  type(700, 104);
  const title = lines(ctx, card.name, WIDTH - EDGE * 2);
  if (band) { ctx.fillStyle = card.colour; ctx.fillRect(0, y - 24, WIDTH, title.length * 116 + 72); }
  ctx.fillStyle = band ? "#ffffff" : card.template === "clean" ? card.colour : ink;
  for (const line of title) { y += 104; ctx.fillText(line, EDGE, y); y += 12; }
  y += band ? 84 : 36;

  type(500, 44); ctx.fillStyle = soft; ctx.fillText(card.serve, EDGE, y + 20); y += 120;

  for (const [item, dose] of card.rows) {
    type(700, 50); ctx.fillStyle = ink;
    const doseWidth = ctx.measureText(dose).width;
    ctx.fillText(dose, WIDTH - EDGE - doseWidth, y);
    type(500, 50);
    for (const [index, line] of lines(ctx, item, WIDTH - EDGE * 2 - doseWidth - 40).entries()) { if (index) y += 60; ctx.fillText(line, EDGE, y); }
    y += 84;
  }
  y += 20;

  type(500, 44); ctx.fillStyle = soft;
  for (const line of lines(ctx, card.method, WIDTH - EDGE * 2)) { ctx.fillText(line, EDGE, y); y += 60; }

  type(500, 34); ctx.fillStyle = soft;
  ctx.fillText("Recipes by The Base, thebasebev.com", EDGE, HEIGHT - 240);
  return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
}
