import { row } from '../../testing/fake-supabase';
import { Category, ClothingItem, parseItem } from '../../wardrobe/clothing-item';
import { buildCombinations, missingCategories } from './combinations';

const item = (category: Category, id: string = category): ClothingItem =>
  parseItem(row({ id, category }));
const ids = (outfits: ClothingItem[][]) =>
  outfits.map((outfit) => outfit.map((i) => i.id).join('+'));

describe('missingCategories', () => {
  it('lists everything an empty wardrobe needs', () => {
    expect(missingCategories([], true)).toEqual(['top', 'bottom', 'shoes', 'outerwear']);
  });

  it('does not ask for a coat when it is warm', () => {
    expect(missingCategories([], false)).toEqual(['top', 'bottom', 'shoes']);
  });

  it('accepts a dress instead of a top and a bottom', () => {
    expect(missingCategories([item('dress'), item('shoes')], false)).toEqual([]);
  });

  it('names the bottom when there is only a top', () => {
    expect(missingCategories([item('top'), item('shoes')], false)).toEqual(['bottom']);
  });
});

describe('buildCombinations', () => {
  const wardrobe = [
    item('top', 'shirt'),
    item('top', 'jumper'),
    item('bottom', 'jeans'),
    item('dress'),
    item('shoes', 'boots'),
    item('outerwear', 'coat'),
    item('accessory', 'scarf'),
  ];

  it('combines every top with every bottom, and never puts a dress over jeans', () => {
    expect(ids(buildCombinations(wardrobe, false))).toEqual([
      'dress+boots',
      'shirt+jeans+boots',
      'jumper+jeans+boots',
    ]);
  });

  it('adds a coat to every outfit when one is needed', () => {
    expect(ids(buildCombinations(wardrobe, true))).toEqual([
      'dress+boots+coat',
      'shirt+jeans+boots+coat',
      'jumper+jeans+boots+coat',
    ]);
  });

  it('makes one outfit for each pair of shoes', () => {
    const more = [...wardrobe, item('shoes', 'loafers')];
    expect(buildCombinations(more, false)).toHaveLength(6);
  });
});
