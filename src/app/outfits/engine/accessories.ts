import { ClothingItem, Occasion, Season } from '../../wardrobe/clothing-item';
import { scoreColors } from './color-rules';
import { Outfit } from './score-outfit';

/** Adds a bag or other accessory to each outfit that has a suitable one. The points stay the same. */
export function addAccessories(
  outfits: readonly Outfit[],
  wardrobe: readonly ClothingItem[],
  occasion: Occasion,
  season: Season,
): Outfit[] {
  const accessories = wardrobe.filter(
    (item) =>
      item.category === 'accessory' &&
      item.seasons.includes(season) &&
      item.occasions.includes(occasion),
  );
  const used = new Set<ClothingItem>();
  return outfits.map((outfit) => {
    const accessory = pickAccessory(outfit, accessories, used);
    if (accessory === undefined) return outfit;
    used.add(accessory);
    return {
      ...outfit,
      items: [...outfit.items, accessory],
      reasons: [...outfit.reasons, `${accessory.name} suits the occasion and the colors.`],
    };
  });
}

/** Prefers an accessory that no other outfit has yet, and then one in a color of the outfit. */
function pickAccessory(
  outfit: Outfit,
  accessories: readonly ClothingItem[],
  used: ReadonlySet<ClothingItem>,
): ClothingItem | undefined {
  const colors = outfit.items.map((item) => item.color);
  const preference = (item: ClothingItem) =>
    (used.has(item) ? 0 : 2) + (colors.includes(item.color) ? 1 : 0);
  return accessories
    .filter((item) => scoreColors([...colors, item.color]) >= scoreColors(colors))
    .sort((a, b) => preference(b) - preference(a))[0];
}
