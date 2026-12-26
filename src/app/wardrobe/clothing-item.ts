// These lists must match the check rules in supabase/schema.sql and supabase/sport-occasion.sql.
export const CATEGORIES = ['top', 'bottom', 'dress', 'outerwear', 'shoes', 'accessory'] as const;
export const COLORS = [
  'black',
  'white',
  'gray',
  'beige',
  'brown',
  'navy',
  'blue',
  'green',
  'red',
  'burgundy',
  'pink',
  'purple',
  'yellow',
  'orange',
] as const;
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export const OCCASIONS = ['casual', 'formal', 'business', 'evening', 'sport'] as const;
export const STYLES = ['smart casual', 'streetwear', 'elegant', 'old money'] as const;
export const WARMTH_LABELS = ['Very light', 'Light', 'Medium', 'Warm', 'Very warm'] as const;

export type Category = (typeof CATEGORIES)[number];
export type Color = (typeof COLORS)[number];
export type Season = (typeof SEASONS)[number];
export type Occasion = (typeof OCCASIONS)[number];
export type Style = (typeof STYLES)[number];

export interface ClothingItem {
  readonly id: string;
  readonly name: string;
  readonly category: Category;
  readonly color: Color;
  readonly seasons: readonly Season[];
  readonly occasions: readonly Occasion[];
  readonly style: Style;
  /** 1 = very light, 5 = very warm */
  readonly warmth: number;
  readonly waterproof: boolean;
  readonly imageUrl: string | null;
  readonly createdAt: Date;
}

export type NewClothingItem = Omit<ClothingItem, 'id' | 'imageUrl' | 'createdAt'>;

/** Returns the value if it is in the list, and throws if it is not. */
export function oneOf<T extends string>(list: readonly T[], value: unknown): T {
  const match = list.find((entry) => entry === value);
  if (match === undefined) throw new Error(`Unexpected value: ${String(value)}`);
  return match;
}

function manyOf<T extends string>(list: readonly T[], value: unknown): T[] {
  if (!Array.isArray(value)) throw new Error('Expected a list');
  return value.map((entry) => oneOf(list, entry));
}

/** Checks one database row and turns it into the shape the app uses. */
export function parseItem(row: unknown): ClothingItem {
  if (typeof row !== 'object' || row === null) throw new Error('Expected a clothing item');
  const data = row as Record<string, unknown>;
  if (typeof data['id'] !== 'string' || typeof data['name'] !== 'string') {
    throw new Error('A clothing item needs an id and a name');
  }
  return {
    id: data['id'],
    name: data['name'],
    category: oneOf(CATEGORIES, data['category']),
    color: oneOf(COLORS, data['color']),
    seasons: manyOf(SEASONS, data['seasons']),
    occasions: manyOf(OCCASIONS, data['occasions']),
    style: oneOf(STYLES, data['style']),
    warmth: Number(data['warmth']),
    waterproof: data['waterproof'] === true,
    imageUrl: typeof data['image_url'] === 'string' ? data['image_url'] : null,
    createdAt: new Date(String(data['created_at'])),
  };
}
