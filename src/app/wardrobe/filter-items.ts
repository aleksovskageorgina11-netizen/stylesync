import { CATEGORIES, ClothingItem, COLORS } from './clothing-item';

/** An empty or missing value means "do not filter by this". */
export interface ItemFilters {
  readonly category?: string;
  readonly color?: string;
  readonly season?: string;
  readonly occasion?: string;
}

export function filterItems(items: readonly ClothingItem[], filters: ItemFilters): ClothingItem[] {
  const { category, color, season, occasion } = filters;
  return items.filter(
    (item) =>
      (!category || item.category === category) &&
      (!color || item.color === color) &&
      (!season || item.seasons.some((s) => s === season)) &&
      (!occasion || item.occasions.some((o) => o === occasion)),
  );
}

/** Returns a sorted copy. Items that tie keep the order they came in. */
export function sortItems(
  items: readonly ClothingItem[],
  order: string | undefined,
): ClothingItem[] {
  const copy = [...items];
  switch (order) {
    case 'name':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case 'category':
      return copy.sort((a, b) => CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category));
    case 'color':
      return copy.sort((a, b) => COLORS.indexOf(a.color) - COLORS.indexOf(b.color));
    default:
      return copy.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
}
