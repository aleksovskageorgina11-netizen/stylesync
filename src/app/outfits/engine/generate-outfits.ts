import { Category, ClothingItem, Occasion, Season } from '../../wardrobe/clothing-item';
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

/** The outfit generator: rank every outfit, pick the best and add a bag. */
export function generateOutfits(request: OutfitRequest): OutfitResult {
  const { wardrobe, weather, occasion, date, count } = request;
  const season = seasonOf(date);
  const { outfits, missing } = rankOutfits(wardrobe, weather, occasion, season);
  return {
    outfits: addAccessories(pickVaried(outfits, count), wardrobe, occasion, season),
    missing,
  };
}

/** Every possible outfit, best first: keep what is wearable, combine it and score it. */
export function rankOutfits(
  wardrobe: readonly ClothingItem[],
  weather: Weather,
  occasion: Occasion,
  season: Season,
): OutfitResult {
  const withCoat = needsCoat(weather);
  const wearable = wardrobe.filter((item) => isWearable(item, weather, season));

  const missing = missingCategories(wearable, withCoat);
  if (missing.length > 0) return { outfits: [], missing };

  const outfits = withoutClashes(buildCombinations(wearable, withCoat))
    .map((items) => scoreOutfit(items, weather, occasion))
    .sort((a, b) => b.score - a.score);
  return { outfits, missing: [] };
}

/** Removes outfits with clashing colors, unless that would leave nothing to suggest. */
function withoutClashes(combinations: ClothingItem[][]): ClothingItem[][] {
  const matching = combinations.filter((items) => !findClash(items.map((item) => item.color)));
  return matching.length > 0 ? matching : combinations;
}

/** Points an outfit loses, only for the order, for each piece that an earlier outfit has. */
const REPEATED_PIECE = 5;
/** More than any score, so every top and dress gets a turn before one is repeated. */
const REPEATED_MAIN_PIECE = 1000;

/**
 * The best outfits often differ only in their shoes. This starts with the best one, and then
 * prefers outfits with other pieces. The points that the user sees do not change.
 */
function pickVaried(ranked: readonly Outfit[], count: number): Outfit[] {
  const used = new Set<ClothingItem>();
  const value = ({ items, score }: Outfit) => {
    const [main, ...others] = items; // the top or the dress always comes first
    const repeated = others.filter((item) => used.has(item)).length;
    return score - repeated * REPEATED_PIECE - (used.has(main) ? REPEATED_MAIN_PIECE : 0);
  };

  let left = ranked;
  const picked: Outfit[] = [];
  while (picked.length < count && left.length > 0) {
    const best = left.reduce((a, b) => (value(b) > value(a) ? b : a));
    best.items.forEach((item) => used.add(item));
    picked.push(best);
    left = left.filter((outfit) => outfit !== best);
  }
  return picked;
}
