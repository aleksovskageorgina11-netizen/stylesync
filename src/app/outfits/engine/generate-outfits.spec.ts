import { row } from '../../testing/fake-supabase';
import { ClothingItem, parseItem } from '../../wardrobe/clothing-item';
import { generateOutfits, OutfitRequest } from './generate-outfits';

/** A winter item for casual days in black, unless the test says otherwise. */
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

const jumper = item('jumper', 'top');
const jeans = item('jeans', 'bottom');
const boots = item('boots', 'shoes', { waterproof: true });
const coat = item('coat', 'outerwear', { warmth: 5, waterproof: true });
const basics = [jumper, jeans, boots, coat];

function generate(changes: Partial<OutfitRequest> = {}) {
  return generateOutfits({
    wardrobe: basics,
    weather: { temperature: 2, raining: false },
    occasion: 'casual',
    date: new Date(2026, 11, 24),
    count: 3,
    ...changes,
  });
}
const ids = (result: ReturnType<typeof generate>) =>
  result.outfits.map((outfit) => outfit.items.map((i) => i.id).join('+'));

describe('generateOutfits', () => {
  it('gives 100 points to an outfit that is right in every way', () => {
    const [best] = generate().outfits;
    expect(best.items).toEqual([jumper, jeans, boots, coat]);
    expect(best.score).toBe(100);
    expect(best.reasons).toEqual([
      'Includes a coat or jacket, because it is 2°C.',
      'Every piece suits this occasion: casual.',
      'The colors go together.',
    ]);
  });

  it('says what is missing instead of returning an empty list', () => {
    expect(generate({ wardrobe: [] })).toEqual({
      outfits: [],
      missing: ['top', 'bottom', 'shoes', 'outerwear'],
    });
  });

  it('treats clothes for another season as missing', () => {
    const sandals = item('sandals', 'shoes', { seasons: ['summer'] });
    expect(generate({ wardrobe: [jumper, jeans, sandals, coat] }).missing).toEqual(['shoes']);
  });

  it('takes the occasion into account and names the piece that does not fit', () => {
    // One of four pieces does not suit the occasion: 50 + 30 * 3/4 + 20 = 92.5, rounded to 93.
    const blouse = item('blouse', 'top', { occasions: ['formal'] });
    const [first] = generate({ wardrobe: [blouse, jeans, boots, coat] }).outfits;
    expect(first.score).toBe(93);
    expect(first.reasons).toContain('Not marked as casual: blouse.');
  });

  it('ranks the outfits by points, best first', () => {
    const tooLight = item('too light', 'top', { warmth: 2 }); // loses 50 * 0.5 / 4 = 6.25
    const wrongOccasion = item('wrong occasion', 'top', { occasions: ['formal'] }); // loses 7.5
    const result = generate({ wardrobe: [...basics, tooLight, wrongOccasion] });
    expect(result.outfits.map((o) => [o.items[0].id, o.score])).toEqual([
      ['jumper', 100],
      ['too light', 94],
      ['wrong occasion', 93],
    ]);
  });

  it('prefers waterproof boots in the rain and warns about the others', () => {
    const suede = item('suede shoes', 'shoes');
    const result = generate({
      wardrobe: [jumper, jeans, suede, boots, coat],
      weather: { temperature: 2, raining: true },
    });
    expect(ids(result)[0]).toBe('jumper+jeans+boots+coat');
    expect(result.outfits[0].reasons).toContain('Ready for wet weather.');
    expect(result.outfits[1].reasons).toContain('Not waterproof: suede shoes.');
  });

  it('leaves out clashing colors when there is another choice', () => {
    const red = item('red jumper', 'top', { color: 'red' });
    const pinkCoat = item('pink coat', 'outerwear', { color: 'pink', warmth: 5 });
    expect(ids(generate({ wardrobe: [red, jeans, boots, coat, pinkCoat] }))).toEqual([
      'red jumper+jeans+boots+coat',
    ]);
  });

  it('still suggests a clashing outfit when it is the only one, and says so', () => {
    const red = item('red jumper', 'top', { color: 'red' });
    const pinkCoat = item('pink coat', 'outerwear', { color: 'pink', warmth: 5 });
    const [only] = generate({ wardrobe: [red, jeans, boots, pinkCoat] }).outfits;
    expect(only.score).toBe(80);
    expect(only.reasons).toContain('red and pink do not go well together.');
  });

  it('suggests different tops before it repeats one', () => {
    const shirt = item('shirt', 'top', { warmth: 3 });
    const loafers = item('loafers', 'shoes');
    const result = generate({ wardrobe: [...basics, shirt, loafers], count: 2 });
    expect(ids(result)).toEqual(['jumper+jeans+boots+coat', 'shirt+jeans+loafers+coat']);
  });

  it('changes the shoes too when others are nearly as good', () => {
    // The loafers are lighter: 50 * 0.25 / 4 = 3.125 points less, but the boots are a repeat (-5).
    const shirt = item('shirt', 'top');
    const loafers = item('loafers', 'shoes', { warmth: 3 });
    const result = generate({ wardrobe: [...basics, shirt, loafers], count: 2 });
    expect(ids(result)).toEqual(['jumper+jeans+boots+coat', 'shirt+jeans+loafers+coat']);
    expect(result.outfits.map((o) => o.score)).toEqual([100, 97]);
  });

  it('repeats good shoes when the others are much worse', () => {
    const shirt = item('shirt', 'top');
    const heels = item('heels', 'shoes', { warmth: 2 }); // 6.25 points less
    const result = generate({ wardrobe: [...basics, shirt, heels], count: 2 });
    expect(ids(result)).toEqual(['jumper+jeans+boots+coat', 'shirt+jeans+boots+coat']);
  });

  it('only adds outfits at the end when more are asked for', () => {
    const wardrobe = [
      ...basics,
      item('shirt', 'top', { warmth: 3 }),
      item('vest', 'top', { warmth: 2 }),
      item('loafers', 'shoes', { warmth: 3 }),
    ];
    const six = ids(generate({ wardrobe, count: 6 }));
    expect(six).toHaveLength(6);
    expect(new Set(six).size).toBe(6);
    expect(ids(generate({ wardrobe, count: 3 }))).toEqual(six.slice(0, 3));
  });

  it('never suggests more outfits than asked for', () => {
    const loafers = item('loafers', 'shoes');
    expect(generate({ wardrobe: [...basics, loafers], count: 1 }).outfits).toHaveLength(1);
  });

  it('leaves the coat at home on a warm day', () => {
    const light = { seasons: ['summer'], warmth: 1 };
    const result = generate({
      wardrobe: [item('dress', 'dress', light), item('sandals', 'shoes', light), coat],
      weather: { temperature: 28, raining: false },
      date: new Date(2026, 6, 1),
    });
    expect(ids(result)).toEqual(['dress+sandals']);
  });

  describe('accessories', () => {
    const bag = (id: string, changes: Record<string, unknown> = {}) =>
      item(id, 'accessory', changes);

    it('adds a bag without changing the points, and explains it', () => {
      const [best] = generate({ wardrobe: [...basics, bag('tote')] }).outfits;
      expect(best.items.at(-1)?.id).toBe('tote');
      expect(best.score).toBe(100);
      expect(best.reasons.at(-1)).toBe('tote suits the occasion and the colors.');
    });

    it('leaves out bags for another season or occasion', () => {
      const wardrobe = [
        ...basics,
        bag('beach bag', { seasons: ['summer'] }),
        bag('clutch', { occasions: ['evening'] }),
      ];
      expect(ids(generate({ wardrobe }))).toEqual(['jumper+jeans+boots+coat']);
    });

    it('leaves out a bag that clashes or adds one strong color too many', () => {
      const red = item('red jumper', 'top', { color: 'red' });
      const blue = item('blue jeans', 'bottom', { color: 'blue' });
      const wardrobe = [
        red,
        blue,
        boots,
        coat,
        bag('pink bag', { color: 'pink' }),
        bag('green bag', { color: 'green' }),
      ];
      expect(ids(generate({ wardrobe }))).toEqual(['red jumper+blue jeans+boots+coat']);
    });

    it('prefers a bag in a color of the outfit', () => {
      const wardrobe = [...basics, bag('beige bag', { color: 'beige' }), bag('black bag')];
      expect(ids(generate({ wardrobe }))).toEqual(['jumper+jeans+boots+coat+black bag']);
    });

    it('gives each outfit another bag, and repeats one only when there are too few', () => {
      const shirt = item('shirt', 'top', { warmth: 3 });
      const vest = item('vest', 'top', { warmth: 2 });
      const wardrobe = [
        ...basics,
        shirt,
        vest,
        bag('beige bag', { color: 'beige' }),
        bag('black bag'),
      ];
      expect(ids(generate({ wardrobe }))).toEqual([
        'jumper+jeans+boots+coat+black bag',
        'shirt+jeans+boots+coat+beige bag',
        'vest+jeans+boots+coat+black bag',
      ]);
    });
  });
});
