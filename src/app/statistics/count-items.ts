import { buildCombinations, missingCategories } from '../outfits/engine/combinations';
import { Category, ClothingItem, Occasion, OCCASIONS } from '../wardrobe/clothing-item';

export interface Count {
  readonly name: string;
  readonly count: number;
}

/**
 * Counts how many items have each name, most first. An item can count for several names:
 * a coat for autumn and winter counts once for both. Names without items are left out.
 */
export function countItems(
  items: readonly ClothingItem[],
  names: readonly string[],
  namesOf: (item: ClothingItem) => readonly string[],
): Count[] {
  return names
    .map((name) => ({ name, count: items.filter((item) => namesOf(item).includes(name)).length }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count);
}

/** How many outfits are possible, without looking at the weather, the colors, coats or bags. */
export function countOutfits(items: readonly ClothingItem[]): number {
  return buildCombinations(items, false).length;
}

export interface Gap {
  readonly occasion: Occasion;
  readonly missing: readonly Category[];
}

/** The occasions that have no complete outfit with a coat, and what each one still needs. */
export function findGaps(items: readonly ClothingItem[]): Gap[] {
  return OCCASIONS.map((occasion) => ({
    occasion,
    missing: missingCategories(
      items.filter((item) => item.occasions.includes(occasion)),
      true,
    ),
  })).filter(({ missing }) => missing.length > 0);
}
