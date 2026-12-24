import { ClothingItem, Occasion } from '../../wardrobe/clothing-item';
import { findClash, scoreColors } from './color-rules';
import { needsCoat, scoreWeather, Weather } from './weather-rules';

/** How much each part counts. Together they make 100 points. */
const WEATHER_POINTS = 50;
const OCCASION_POINTS = 30;
const COLOR_POINTS = 20;

export interface Outfit {
  readonly items: readonly ClothingItem[];
  /** From 0 to 100 */
  readonly score: number;
  /** Short sentences that explain the score to the user. */
  readonly reasons: readonly string[];
}

export function scoreOutfit(
  items: readonly ClothingItem[],
  weather: Weather,
  occasion: Occasion,
): Outfit {
  const colors = items.map((item) => item.color);
  const score =
    WEATHER_POINTS * average(items.map((item) => scoreWeather(item, weather))) +
    OCCASION_POINTS * average(items.map((item) => (item.occasions.includes(occasion) ? 1 : 0))) +
    COLOR_POINTS * scoreColors(colors);
  return { items, score: Math.round(score), reasons: explain(items, weather, occasion) };
}

function average(numbers: readonly number[]): number {
  return numbers.reduce((sum, number) => sum + number, 0) / numbers.length;
}

function explain(items: readonly ClothingItem[], weather: Weather, occasion: Occasion): string[] {
  const reasons: string[] = [];
  if (needsCoat(weather)) {
    reasons.push(`Includes a coat or jacket, because it is ${Math.round(weather.temperature)}°C.`);
  }

  if (weather.raining) {
    const getsWet = items.filter(
      (item) => (item.category === 'outerwear' || item.category === 'shoes') && !item.waterproof,
    );
    reasons.push(
      getsWet.length === 0
        ? 'Ready for wet weather.'
        : `Not waterproof: ${getsWet.map((item) => item.name).join(', ')}.`,
    );
  }

  const unsuitable = items.filter((item) => !item.occasions.includes(occasion));
  reasons.push(
    unsuitable.length === 0
      ? `Every piece suits this occasion: ${occasion}.`
      : `Not marked as ${occasion}: ${unsuitable.map((item) => item.name).join(', ')}.`,
  );

  const clash = findClash(items.map((item) => item.color));
  reasons.push(
    clash ? `${clash[0]} and ${clash[1]} do not go well together.` : 'The colors go together.',
  );
  return reasons;
}
