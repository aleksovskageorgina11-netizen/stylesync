import { row } from '../testing/fake-supabase';
import { parseItem } from './clothing-item';
import { filterItems, sortItems } from './filter-items';

const items = [
  parseItem(
    row({
      id: 'coat',
      name: 'Wool coat',
      category: 'outerwear',
      color: 'black',
      seasons: ['winter'],
      occasions: ['formal', 'casual'],
      created_at: '2026-12-02T10:00:00Z',
    }),
  ),
  parseItem(
    row({
      id: 'jeans',
      name: 'Blue jeans',
      category: 'bottom',
      color: 'blue',
      seasons: ['spring', 'winter'],
      occasions: ['casual'],
      created_at: '2026-12-03T10:00:00Z',
    }),
  ),
  parseItem(
    row({
      id: 'shirt',
      name: 'Linen shirt',
      category: 'top',
      color: 'white',
      seasons: ['summer'],
      occasions: ['casual'],
      created_at: '2026-12-01T10:00:00Z',
    }),
  ),
];
const ids = (list: readonly { id: string }[]) => list.map((item) => item.id);

describe('filterItems', () => {
  it('keeps everything when no filter is set', () => {
    expect(ids(filterItems(items, {}))).toEqual(['coat', 'jeans', 'shirt']);
    expect(ids(filterItems(items, { color: '' }))).toEqual(['coat', 'jeans', 'shirt']);
  });

  it('finds an item by any one of its seasons', () => {
    expect(ids(filterItems(items, { season: 'winter' }))).toEqual(['coat', 'jeans']);
  });

  it('needs every filter to match', () => {
    expect(ids(filterItems(items, { season: 'winter', occasion: 'formal' }))).toEqual(['coat']);
    expect(ids(filterItems(items, { category: 'top', color: 'black' }))).toEqual([]);
  });
});

describe('sortItems', () => {
  it('puts the newest first unless told otherwise', () => {
    expect(ids(sortItems(items, undefined))).toEqual(['jeans', 'coat', 'shirt']);
  });

  it('sorts by name, category or color', () => {
    expect(ids(sortItems(items, 'name'))).toEqual(['jeans', 'shirt', 'coat']);
    expect(ids(sortItems(items, 'category'))).toEqual(['shirt', 'jeans', 'coat']);
    expect(ids(sortItems(items, 'color'))).toEqual(['coat', 'shirt', 'jeans']);
  });

  it('does not reorder the list it was given', () => {
    const list = [...items];
    sortItems(list, 'name');
    expect(ids(list)).toEqual(['coat', 'jeans', 'shirt']);
  });
});
