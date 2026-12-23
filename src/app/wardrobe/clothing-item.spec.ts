import { row } from '../testing/fake-supabase';
import { parseItem } from './clothing-item';

describe('parseItem', () => {
  it('turns a database row into the shape the app uses', () => {
    expect(parseItem(row({ image_url: 'https://example.com/a.jpg' }))).toEqual({
      id: '1',
      name: 'Navy blazer',
      category: 'outerwear',
      color: 'navy',
      seasons: ['autumn'],
      occasions: ['business'],
      style: 'elegant',
      warmth: 3,
      waterproof: false,
      imageUrl: 'https://example.com/a.jpg',
      createdAt: new Date('2026-12-01T10:00:00Z'),
    });
  });

  it('refuses a value that is not in the lists', () => {
    expect(() => parseItem(row({ color: 'blak' }))).toThrow('Unexpected value: blak');
    expect(() => parseItem(row({ seasons: ['winterr'] }))).toThrow('Unexpected value: winterr');
  });
});
