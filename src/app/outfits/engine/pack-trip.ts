import { Category, ClothingItem, Occasion, Season } from '../../wardrobe/clothing-item';
import { addAccessories } from './accessories';
import { rankOutfits } from './generate-outfits';
import { Outfit } from './score-outfit';
import { Weather } from './weather-rules';

export interface DayPlan {
  /** undefined when the wardrobe has no complete outfit for the weather */
  readonly outfit: Outfit | undefined;
  readonly missing: readonly Category[];
}

export interface PackingPlan {
  /** One plan for each day, in the same order. */
  readonly days: readonly DayPlan[];
  /** Everything to put in the suitcase, each item once. */
  readonly items: readonly ClothingItem[];
}

/** Points an outfit gains, only for the choice, for each piece that is already in the suitcase. */
const PACKED_PIECE = 5;
/** More than any score, so there is another top or dress each day when possible. */
const WORN_MAIN_PIECE = 1000;

/** Picks an outfit for each day: another top or dress, but the same shoes and coat if they fit. */
export function packTrip(
  wardrobe: readonly ClothingItem[],
  weather: readonly Weather[],
  occasion: Occasion,
): PackingPlan {
  const packed = new Set<ClothingItem>();

  const days = weather.map((today): DayPlan => {
    const season = seasonForTrip(today.temperature);
    const { outfits, missing } = rankOutfits(wardrobe, today, occasion, season);
    if (outfits.length === 0) return { outfit: undefined, missing };

    const value = ({ items, score }: Outfit) => {
      const [main, ...others] = items; // the top or the dress always comes first
      const alreadyPacked = others.filter((item) => packed.has(item)).length;
      return score + alreadyPacked * PACKED_PIECE - (packed.has(main) ? WORN_MAIN_PIECE : 0);
    };
    const best = outfits.reduce((a, b) => (value(b) > value(a) ? b : a));
    const outfit = addBag(best, wardrobe, packed, occasion, season);
    outfit.items.forEach((item) => packed.add(item));
    return { outfit, missing: [] };
  });

  return { days, items: [...packed] };
}

/** Takes a bag from the suitcase when one fits, and a new one only when none does. */
function addBag(
  outfit: Outfit,
  wardrobe: readonly ClothingItem[],
  packed: ReadonlySet<ClothingItem>,
  occasion: Occasion,
  season: Season,
): Outfit {
  const [withPackedBag] = addAccessories([outfit], [...packed], occasion, season);
  if (withPackedBag !== outfit) return withPackedBag;
  return addAccessories([outfit], wardrobe, occasion, season)[0];
}

/** At the destination the temperature counts, not the month: December is warm in Dubai. */
export function seasonForTrip(temperature: number): Season {
  if (temperature < 10) return 'winter';
  if (temperature < 15) return 'autumn';
  if (temperature < 20) return 'spring';
  return 'summer';
}
