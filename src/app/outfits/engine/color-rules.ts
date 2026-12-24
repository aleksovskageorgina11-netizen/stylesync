import { Color } from '../../wardrobe/clothing-item';

/** Neutral colors go with everything. */
const NEUTRALS: readonly Color[] = ['black', 'white', 'gray', 'beige', 'navy'];

/** Pairs that should not be worn together. The order inside a pair does not matter. */
const CLASHES: readonly (readonly [Color, Color])[] = [
  ['red', 'pink'],
  ['red', 'orange'],
  ['green', 'purple'],
  ['orange', 'purple'],
    ['brown', 'purple'],
];

/** An outfit with more strong colors than this starts to look busy. */
const MAX_STRONG_COLORS = 2;
const EXTRA_COLOR_PENALTY = 0.25;

export function clashes(a: Color, b: Color): boolean {
  return CLASHES.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
}

/** The first pair of colors that clash, or null when they all go together. */
export function findClash(colors: readonly Color[]): readonly [Color, Color] | null {
  for (const [index, first] of colors.entries()) {
    const second = colors.slice(index + 1).find((color) => clashes(first, color));
    if (second) return [first, second];
  }
  return null;
}

/** How well an outfit's colors go together, from 0 (they clash) to 1. */
export function scoreColors(colors: readonly Color[]): number {
  if (findClash(colors)) return 0;
  // A Set keeps each color once: two blue items count as one strong color.
  const strong = new Set(colors.filter((color) => !NEUTRALS.includes(color)));
  const extra = Math.max(0, strong.size - MAX_STRONG_COLORS);
  return Math.max(0, 1 - extra * EXTRA_COLOR_PENALTY);
}
