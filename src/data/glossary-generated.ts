import generated from "./glossary-extras.generated.json";
import type { GlossaryExtra } from "./glossary-extras";

// Terms written in content/glossary/*.md and published by scripts/publish-glossary-terms.mjs.
// The hand written GLOSSARY_EXTRAS win when both name the same slug.
export type GeneratedGlossaryExtra = GlossaryExtra & {
  product: { href: string; label: string };
  related: readonly string[];
};

type Raw = {
  title: string;
  description: string;
  answer: string;
  product: { href: string; label: string };
  links: string[][];
  questions: { q: string; a: string }[];
  related: string[];
};

export const GENERATED_GLOSSARY_EXTRAS: Readonly<Record<string, GeneratedGlossaryExtra>> = Object.fromEntries(
  Object.entries(generated as Record<string, Raw>).map(([slug, raw]) => [
    slug,
    {
      title: raw.title,
      description: raw.description,
      answer: raw.answer,
      product: raw.product,
      links: raw.links.map(([href, label]) => [href, label] as const),
      questions: raw.questions,
      related: raw.related,
    },
  ]),
);
