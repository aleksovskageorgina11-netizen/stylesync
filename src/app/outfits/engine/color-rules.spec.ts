import { clashes, findClash, scoreColors } from './color-rules';

describe('clashes', () => {
  it('works in both directions', () => {
    expect(clashes('red', 'pink')).toBe(true);
    expect(clashes('pink', 'red')).toBe(true);
        expect(clashes('brown', 'purple')).toBe(true);
  });

  it('lets a color go with itself and with colors that are not on the list', () => {
    expect(clashes('red', 'red')).toBe(false);
    expect(clashes('red', 'navy')).toBe(false);
  });
});

describe('findClash', () => {
  it('names the two colors, even when they are not next to each other', () => {
    expect(findClash(['black', 'green', 'white', 'purple'])).toEqual(['green', 'purple']);
  });

  it('returns null when everything goes together', () => {
    expect(findClash(['black', 'green', 'white'])).toBeNull();
    expect(findClash([])).toBeNull();
  });
});

describe('scoreColors', () => {
  it('does not count neutral colors, even next to two strong ones', () => {
    for (const neutral of ['black', 'white', 'gray', 'beige', 'navy'] as const) {
      expect(scoreColors(['blue', 'burgundy', neutral])).toBe(1);
    }
  });

  it('gives 0 when two colors clash', () => {
    expect(scoreColors(['black', 'red', 'pink'])).toBe(0);
  });

  it('allows two strong colors and takes off a quarter for each one after that', () => {
    expect(scoreColors(['blue', 'burgundy', 'black'])).toBe(1);
    expect(scoreColors(['blue', 'burgundy', 'brown'])).toBe(0.75);
    expect(scoreColors(['blue', 'burgundy', 'brown', 'yellow'])).toBe(0.5);
  });

  it('counts a repeated color once', () => {
    expect(scoreColors(['blue', 'blue', 'blue', 'burgundy'])).toBe(1);
  });
});
