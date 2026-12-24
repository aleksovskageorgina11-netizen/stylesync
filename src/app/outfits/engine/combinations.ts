import { Category, ClothingItem } from '../../wardrobe/clothing-item';

function inCategory(items: readonly ClothingItem[], category: Category): ClothingItem[] {
  return items.filter((item) => item.category === category);
}

/** The categories that stop us from building even one outfit. Empty when nothing is missing. */
export function missingCategories(items: readonly ClothingItem[], withCoat: boolean): Category[] {
  const has = (category: Category) => items.some((item) => item.category === category);
  const missing: Category[] = [];
  // A dress replaces both the top and the bottom.
  if (!has('dress')) {
    if (!has('top')) missing.push('top');
    if (!has('bottom')) missing.push('bottom');
  }
  if (!has('shoes')) missing.push('shoes');
  if (withCoat && !has('outerwear')) missing.push('outerwear');
  return missing;
}

/** Every possible outfit: a dress or a top with a bottom, then shoes, then a coat if needed. */
export function buildCombinations(
  items: readonly ClothingItem[],
  withCoat: boolean,
): ClothingItem[][] {
  const dresses = inCategory(items, 'dress').map((dress) => [dress]);
  const sets = inCategory(items, 'top').flatMap((top) =>
    inCategory(items, 'bottom').map((bottom) => [top, bottom]),
  );
  const withShoes = addEach([...dresses, ...sets], inCategory(items, 'shoes'));
  return withCoat ? addEach(withShoes, inCategory(items, 'outerwear')) : withShoes;
}

/** Pairs every outfit with every extra item: 3 outfits and 2 coats give 6 outfits. */
function addEach(
  outfits: readonly ClothingItem[][],
  extras: readonly ClothingItem[],
): ClothingItem[][] {
  return outfits.flatMap((outfit) => extras.map((extra) => [...outfit, extra]));
}
