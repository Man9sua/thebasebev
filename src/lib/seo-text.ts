// Search snippets: titles up to 60 characters, descriptions up to 155 (relaunch spec, point 10).
const TRAILING = /[\s,;:–—|·-]+$|\s+(?:for|and|or|of|the|to|a|an|in|with|per|by|on|at|from|your|is)$/i;

function trimEnd(value: string) {
  let result = value;
  for (let previous = ""; previous !== result; ) {
    previous = result;
    result = result.replace(TRAILING, "");
  }
  return result;
}

function cutAtWord(value: string, max: number) {
  const cut = value.slice(0, max + 1);
  const space = cut.lastIndexOf(" ");
  return trimEnd(space > 0 ? cut.slice(0, space) : value.slice(0, max));
}

export function seoTitle(value: string, max = 60) {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  // Drop a trailing "| Brand" or similar segment before cutting words.
  const parts = text.split(" | ");
  while (parts.length > 1 && parts.join(" | ").length > max) parts.pop();
  const joined = parts.join(" | ");
  if (joined.length <= max && joined.length >= 35) return joined;
  return cutAtWord(text, max);
}

export function seoDescription(value: string, max = 155) {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const head = text.slice(0, max);
  const sentence = Math.max(head.lastIndexOf(". "), head.lastIndexOf("! "), head.lastIndexOf("? "));
  if (sentence >= 80) return head.slice(0, sentence + 1);
  return `${cutAtWord(text, max - 1)}.`;
}
