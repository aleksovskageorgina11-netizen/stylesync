import { Category, ClothingItem, Occasion } from '../../wardrobe/clothing-item';
import { addAccessories } from './accessories';
import { findClash } from './color-rules';
import { buildCombinations, missingCategories } from './combinations';
import { Outfit, scoreOutfit } from './score-outfit';
import { isWearable, needsCoat, seasonOf, Weather } from './weather-rules';

export interface OutfitRequest {
  readonly wardrobe: readonly ClothingItem[];
  readonly weather: Weather;
  readonly occasion: Occasion;
  readonly date: Date;
  /** The most outfits to suggest. */
  readonly count: number;
}

export interface OutfitResult {
  /** Best first. */
  readonly outfits: readonly Outfit[];
  /** What the wardrobe lacks for this weather. Empty when there are outfits. */
  readonly missing: readonly Category[];
}

/** The outfit generator: keep what is wearable, combine it, score it, pick the best and add a bag. */
export function generateOutfits(request: OutfitRequest): OutfitResult {
  const { wardrobe, weather, occasion, date, count } = request;
  const season = seasonOf(date);
  const withCoat = needsCoat(weather);
  const wearable = wardrobe.filter((item) => isWearable(item, weather, season));

  const missing = missingCategories(wearable, withCoat);
  if (missing.length > 0) return { outfits: [], missing };

  const ranked = withoutClashes(buildCombinations(wearable, withCoat))
    .map((items) => scoreOutfit(items, weather, occasion))
    .sort((a, b) => b.score - a.score);
  const outfits = addAccessories(pickVaried(ranked, count), wardrobe, occasion, season);
  return { outfits, missing: [] };
}

/** Removes outfits with clashing colors, unless that would leave nothing to suggest. */
function withoutClashes(combinations: ClothingItem[][]): ClothingItem[][] {
  const matching = combinations.filter((items) => !findClash(items.map((item) => item.color)));
  return matching.length > 0 ? matching : combinations;
}

/**
 * The best outfits often differ only in their shoes. This prefers a new top or dress
 * each time, and repeats one only when there are not enough of them.
 */
function pickVaried(ranked: readonly Outfit[], count: number): Outfit[] {
  const used = new Set<string>();
  const fresh: Outfit[] = [];
  const repeats: Outfit[] = [];
  for (const outfit of ranked) {
    const main = outfit.items[0].id; // the top or the dress always comes first
    (used.has(main) ? repeats : fresh).push(outfit);
    used.add(main);
  }
  return [...fresh, ...repeats].slice(0, count).sort((a, b) => b.score - a.score);
}
