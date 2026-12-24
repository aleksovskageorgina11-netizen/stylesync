import { row } from '../../testing/fake-supabase';
import { ClothingItem, parseItem } from '../../wardrobe/clothing-item';
import {
  idealWarmth,
  isWearable,
  needsCoat,
  scoreWeather,
  seasonOf,
  Weather,
} from './weather-rules';

const item = (changes: Record<string, unknown>): ClothingItem => parseItem(row(changes));
const dry = (temperature: number): Weather => ({ temperature, raining: false });
const rain = (temperature: number): Weather => ({ temperature, raining: true });

describe('needsCoat', () => {
  it('asks for a coat below 15 degrees, but not at exactly 15', () => {
    expect(needsCoat(dry(14.9))).toBe(true);
    expect(needsCoat(dry(15))).toBe(false);
  });
});

describe('seasonOf', () => {
  it('changes season on the first day of March, June, September and December', () => {
    expect(seasonOf(new Date(2026, 1, 28))).toBe('winter');
    expect(seasonOf(new Date(2026, 2, 1))).toBe('spring');
    expect(seasonOf(new Date(2026, 5, 1))).toBe('summer');
    expect(seasonOf(new Date(2026, 8, 1))).toBe('autumn');
    expect(seasonOf(new Date(2026, 11, 1))).toBe('winter');
  });
});

describe('idealWarmth', () => {
  it('wants the warmest coat below 5 degrees, but not at exactly 5', () => {
    const coat = item({ category: 'outerwear' });
    expect(idealWarmth(coat, dry(4.9))).toBe(5);
    expect(idealWarmth(coat, dry(5))).toBe(4);
  });

  it('allows lighter clothes under a coat', () => {
    expect(idealWarmth(item({ category: 'top' }), dry(2))).toBe(4);
  });

  it('wants light clothes on a hot day', () => {
    expect(idealWarmth(item({ category: 'top' }), dry(30))).toBe(1);
  });
});

describe('isWearable', () => {
  const top = (warmth: number, seasons = ['winter']) => item({ category: 'top', warmth, seasons });

  it('rules out clothes for another season', () => {
    expect(isWearable(top(4, ['summer']), dry(2), 'winter')).toBe(false);
  });

  it('rules out clothes that are much too light, and keeps those on the limit', () => {
    // At 2 degrees the ideal top has warmth 4, so 2 is the lightest allowed.
    expect(isWearable(top(2), dry(2), 'winter')).toBe(true);
    expect(isWearable(top(1), dry(2), 'winter')).toBe(false);
  });
});

describe('scoreWeather', () => {
  it('gives 1 for the ideal warmth and loses a quarter for each step away', () => {
    expect(scoreWeather(item({ category: 'outerwear', warmth: 5 }), dry(2))).toBe(1);
    expect(scoreWeather(item({ category: 'outerwear', warmth: 3 }), dry(2))).toBe(0.5);
  });

  it('prefers a waterproof coat in the rain, but still allows the other one', () => {
    const coat = { category: 'outerwear', warmth: 5 };
    expect(scoreWeather(item({ ...coat, waterproof: true }), rain(2))).toBe(1);
    expect(scoreWeather(item({ ...coat, waterproof: false }), rain(2))).toBeCloseTo(0.7);
  });

  it('prefers waterproof shoes in the rain too', () => {
    const shoes = { category: 'shoes', warmth: 4 };
    expect(scoreWeather(item({ ...shoes, waterproof: true }), rain(2))).toBe(1);
    expect(scoreWeather(item({ ...shoes, waterproof: false }), rain(2))).toBeCloseTo(0.7);
  });

  it('does not care whether a top is waterproof', () => {
    expect(scoreWeather(item({ category: 'top', warmth: 4 }), rain(2))).toBe(1);
  });
});
