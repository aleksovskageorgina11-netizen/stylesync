import { ClothingItem, Occasion, OCCASIONS, oneOf } from '../wardrobe/clothing-item';

export interface FavoriteOutfit {
  readonly id: string;
  readonly name: string;
  readonly occasion: Occasion;
  readonly itemIds: readonly string[];
}

/** Checks one database row and turns it into the shape the app uses. */
export function parseFavorite(row: unknown): FavoriteOutfit {
  if (typeof row !== 'object' || row === null) throw new Error('Expected a favorite outfit');
  const { id, name, occasion, item_ids: itemIds } = row as Record<string, unknown>;
  if (typeof id !== 'string' || typeof name !== 'string' || !Array.isArray(itemIds)) {
    throw new Error('A favorite outfit needs an id, a name and items');
  }
  return { id, name, occasion: oneOf(OCCASIONS, occasion), itemIds: itemIds.map(String) };
}

const MAX_NAME_LENGTH = 80; // the same limit as in supabase/schema.sql

/** Names an outfit after its main pieces: "Green top with jeans", or just the dress. */
export function nameOutfit(items: readonly ClothingItem[]): string {
  return items
    .filter(
      (item) => item.category === 'dress' || item.category === 'top' || item.category === 'bottom',
    )
    .map((item) => item.name)
    .join(' with ')
    .slice(0, MAX_NAME_LENGTH);
}

/** Do both lists hold the same items? The order does not matter. */
export function sameItems(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id) => b.includes(id));
}
