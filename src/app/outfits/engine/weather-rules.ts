import { ClothingItem, Season } from '../../wardrobe/clothing-item';

export interface Weather {
  /** In °C */
  readonly temperature: number;
  readonly raining: boolean;
}

/** Below this temperature every outfit needs a coat or jacket. */
export const COAT_BELOW = 15;
/** Below this temperature the warmest clothes are best. */
export const WARMEST_BELOW = 5;

/** An item may be this many warmth steps away from the ideal before it is ruled out. */
const MAX_WARMTH_GAP = 2;
const RAIN_PENALTY = 0.3;

export function needsCoat(weather: Weather): boolean {
  return weather.temperature < COAT_BELOW;
}

/** The season for a date in the northern hemisphere: December to February is winter. */
export function seasonOf(date: Date): Season {
  const month = date.getMonth(); // 0 = January
  if (month === 11 || month <= 1) return 'winter';
  if (month <= 4) return 'spring';
  if (month <= 7) return 'summer';
  return 'autumn';
}

/** The best warmth for this item: 1 = very light, 5 = very warm. */
export function idealWarmth(item: ClothingItem, weather: Weather): number {
  const forTheDay = warmthForTemperature(weather.temperature);
  // Under a coat, the other clothes can be one step lighter.
  const isUnderCoat = needsCoat(weather) && item.category !== 'outerwear';
  return isUnderCoat ? forTheDay - 1 : forTheDay;
}

function warmthForTemperature(temperature: number): number {
  if (temperature < WARMEST_BELOW) return 5;
  if (temperature < 12) return 4;
  if (temperature < 18) return 3;
  if (temperature < 24) return 2;
  return 1;
}

/** Can this item be worn today at all? */
export function isWearable(item: ClothingItem, weather: Weather, season: Season): boolean {
  const gap = Math.abs(item.warmth - idealWarmth(item, weather));
  return item.seasons.includes(season) && gap <= MAX_WARMTH_GAP;
}

/** How well an item suits the weather, from 0 (badly) to 1 (perfectly). */
export function scoreWeather(item: ClothingItem, weather: Weather): number {
  const gap = Math.abs(item.warmth - idealWarmth(item, weather));
  const warmthScore = 1 - gap / 4; // 4 is the largest possible gap (from 1 to 5)
  // Rain only lowers the score, so there is still an outfit without waterproof clothes.
  const getsWet =
    weather.raining &&
    !item.waterproof &&
    (item.category === 'outerwear' || item.category === 'shoes');
  return Math.max(0, getsWet ? warmthScore - RAIN_PENALTY : warmthScore);
}
