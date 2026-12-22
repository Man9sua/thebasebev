// Number of single-letter edits between two words: insert, delete, replace, swap neighbours.
export function editDistance(a: string, b: string, limit: number): number {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let beforePrevious: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    let best = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, beforePrevious[j - 2] + 1);
      current[j] = value;
      best = Math.min(best, value);
    }
    if (best > limit) return limit + 1;
    beforePrevious = previous;
    previous = current;
  }
  return previous[b.length];
}

// Short words change meaning with one letter, so they must match exactly.
export function allowedEdits(word: string): number {
  if (word.length < 4) return 0;
  return word.length < 8 ? 1 : 2;
}

// Total edits needed to find every query word among the name's words, or Infinity.
export function fuzzyCost(queryWords: readonly string[], nameWords: readonly string[]): number {
  let total = 0;
  for (const query of queryWords) {
    const limit = allowedEdits(query);
    let best = Number.POSITIVE_INFINITY;
    for (const word of nameWords) {
      const distance = word.startsWith(query) ? 0 : editDistance(query, word, limit);
      if (distance <= limit && distance < best) best = distance;
    }
    if (best === Number.POSITIVE_INFINITY) return best;
    total += best;
  }
  return total;
}

// "Crème Brûlée" and "creme brulee" are the same words to a customer.
export function searchWords(text: string): string[] {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

// Exact matches in any word order; only when there are none, the closest spellings.
export function matchByWords<T>(items: readonly T[], query: string, words: (item: T) => readonly string[]): T[] {
  const queryWords = searchWords(query);
  if (!queryWords.length) return [...items];
  const exact = items.filter((item) => queryWords.every((word) => words(item).some((candidate) => candidate.includes(word))));
  if (exact.length) return exact;
  return items.map((item) => ({ item, cost: fuzzyCost(queryWords, words(item)) }))
    .filter((entry) => Number.isFinite(entry.cost))
    .sort((left, right) => left.cost - right.cost)
    .map((entry) => entry.item);
}
