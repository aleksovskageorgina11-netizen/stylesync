import { row } from '../../testing/fake-supabase';
import { ClothingItem, parseItem } from '../../wardrobe/clothing-item';
import { packTrip, seasonForTrip } from './pack-trip';

const item = (id: string, category: string, changes: Record<string, unknown> = {}): ClothingItem =>
  parseItem(
    row({
      id,
      name: id,
      category,
      color: 'black',
      seasons: ['winter'],
      occasions: ['casual'],
      warmth: 4,
      ...changes,
    }),
  );

const basics = [
  item('jumper', 'top'),
  item('jeans', 'bottom'),
  item('boots', 'shoes'),
  item('coat', 'outerwear', { warmth: 5 }),
];
const cold = { temperature: 2, raining: false };
const names = (items: readonly ClothingItem[] | undefined) => items?.map((i) => i.id).join('+');

describe('packTrip', () => {
  it('changes the top each day, but packs the shoes and the coat once', () => {
    const wardrobe = [...basics, item('shirt', 'top'), item('loafers', 'shoes')];
    const plan = packTrip(wardrobe, [cold, cold], 'casual');
    expect(plan.days.map((day) => names(day.outfit?.items))).toEqual([
      'jumper+jeans+boots+coat',
      'shirt+jeans+boots+coat',
    ]);
    expect(names(plan.items)).toBe('jumper+jeans+boots+coat+shirt');
  });

  it('packs other shoes when the packed ones are too warm for the day', () => {
    const allCold = { seasons: ['winter', 'autumn'] };
    const wardrobe = [
      item('jumper', 'top', allCold),
      item('jeans', 'bottom', allCold),
      item('boots', 'shoes', { ...allCold, warmth: 5 }),
      item('sneakers', 'shoes', { ...allCold, warmth: 2 }),
      item('coat', 'outerwear', { ...allCold, warmth: 5 }),
    ];
    const mild = { temperature: 14, raining: false };
    expect(names(packTrip(wardrobe, [cold, mild], 'casual').items)).toBe(
      'jumper+jeans+boots+coat+sneakers',
    );
  });

  it('wears a top again when there are more days than tops', () => {
    const plan = packTrip(basics, [cold, cold, cold], 'casual');
    expect(plan.days.map((day) => names(day.outfit?.items))).toEqual(
      Array(3).fill('jumper+jeans+boots+coat'),
    );
    expect(plan.items).toHaveLength(4);
  });

  it('keeps one bag for the whole trip, even when another one matches better', () => {
    const wardrobe = [
      item('jumper', 'top'),
      item('beige shirt', 'top', { color: 'beige' }),
      item('jeans', 'bottom', { color: 'gray' }),
      item('boots', 'shoes', { color: 'gray' }),
      item('coat', 'outerwear', { color: 'gray', warmth: 5 }),
      item('beige bag', 'accessory', { color: 'beige' }),
      item('black bag', 'accessory'),
    ];
    const plan = packTrip(wardrobe, [cold, cold], 'casual');
    expect(names(plan.items)).toBe('jumper+jeans+boots+coat+black bag+beige shirt');
  });

  it('says what is missing for one day, and still plans the others', () => {
    const plan = packTrip(basics, [cold, { temperature: 30, raining: false }], 'casual');
    expect(plan.days[0].outfit).toBeDefined();
    expect(plan.days[1]).toEqual({ outfit: undefined, missing: ['top', 'bottom', 'shoes'] });
  });

  it('chooses the season by the temperature', () => {
    expect([9, 10, 14, 15, 19, 20].map(seasonForTrip)).toEqual([
      'winter',
      'autumn',
      'autumn',
      'spring',
      'spring',
      'summer',
    ]);
  });
});
