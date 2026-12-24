import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../app.config';
import { SUPABASE } from '../shared/supabase';
import { FakeSupabase, row } from '../testing/fake-supabase';
import { parseItem } from '../wardrobe/clothing-item';
import { nameOutfit, sameItems } from './favorite-outfit';

const rows = [
  ['jumper', 'top'],
  ['jeans', 'bottom'],
  ['boots', 'shoes'],
  ['coat', 'outerwear'],
].map(([id, category]) =>
  row({ id, name: id, category, seasons: ['winter'], occasions: ['casual'], warmth: 4 }),
);

describe('nameOutfit', () => {
  it('names the top and the bottom, but not the shoes and the coat', () => {
    expect(nameOutfit(rows.map(parseItem))).toBe('jumper with jeans');
  });

  it('is never longer than the database allows', () => {
    expect(nameOutfit([parseItem(row({ category: 'dress', name: 'x'.repeat(100) }))])).toHaveLength(
      80,
    );
  });
});

describe('sameItems', () => {
  it('ignores the order, but not a missing item', () => {
    expect(sameItems(['a', 'b'], ['b', 'a'])).toBe(true);
    expect(sameItems(['a', 'b'], ['a', 'b', 'c'])).toBe(false);
    expect(sameItems(['a', 'b'], ['a', 'c'])).toBe(false);
  });
});

describe('Favorites', () => {
  let database: FakeSupabase;
  let harness: RouterTestingHarness;
  const favorite = {
    id: 'f1',
    name: 'Monday outfit',
    occasion: 'casual',
    item_ids: ['jumper', 'jeans', 'boots', 'coat'],
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 24) });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    database = new FakeSupabase();
    database.rows = rows;
    database.loggedIn = true;
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClientTesting(),
        { provide: SUPABASE, useValue: database.client },
      ],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Lets the fake database answer. The weather request stays open, so whenStable would never end. */
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 20));
    harness.detectChanges();
  }

  async function open(url: string): Promise<void> {
    harness = await RouterTestingHarness.create(url);
    await settle();
  }

  const page = () => harness.fixture.nativeElement as HTMLElement;
  const button = (text: string) =>
    [...page().querySelectorAll('button')].find((b) => b.textContent?.trim() === text);
  const names = () => [...page().querySelectorAll('h2')].map((h) => h.textContent);

  it('saves a suggested outfit and then shows that it is saved', async () => {
    await open('/outfits');
    button('Save to favorites')!.click();
    await settle();
    expect(database.inserted).toEqual([
      {
        name: 'jumper with jeans',
        occasion: 'casual',
        item_ids: ['jumper', 'jeans', 'boots', 'coat'],
      },
    ]);
    expect(button('Save to favorites')).toBeUndefined();
    expect(page().textContent).toContain('Saved in your favorites');
  });

  it('says so when saving fails, and lets the user try again', async () => {
    await open('/outfits');
    database.error = new Error('offline');
    button('Save to favorites')!.click();
    await settle();
    expect(page().querySelector('[role=alert]')?.textContent).toContain('could not be saved');
    expect(button('Save to favorites')?.disabled).toBe(false);
  });

  it('shows a favorite with all its pieces, in the order they were saved', async () => {
    database.rows = [...rows].reverse();
    database.favorites = [favorite];
    await open('/favorites');
    expect(names()).toEqual(['Monday outfit']);
    expect([...page().querySelectorAll('li a')].map((a) => a.textContent)).toEqual([
      'jumper',
      'jeans',
      'boots',
      'coat',
    ]);
    expect(page().textContent).not.toContain('no longer in the wardrobe');
  });

  it('warns when a piece is gone', async () => {
    database.favorites = [{ ...favorite, item_ids: ['jumper', 'sold'] }];
    await open('/favorites');
    expect(page().textContent).toContain('no longer in the wardrobe');
  });

  it('removes only the chosen favorite', async () => {
    database.favorites = [favorite, { ...favorite, id: 'f2', name: 'Friday outfit' }];
    await open('/favorites');
    button('Remove')!.click();
    await settle();
    expect(names()).toEqual(['Friday outfit']);
  });

  it('invites the user to find an outfit when there are none', async () => {
    await open('/favorites');
    expect(page().textContent).toContain('There are no saved outfits yet.');
  });

  it('lets a visitor look, but not save or remove', async () => {
    database.loggedIn = false;
    database.favorites = [favorite];
    await open('/favorites');
    expect(names()).toEqual(['Monday outfit']);
    expect(button('Remove')).toBeUndefined();
    await harness.navigateByUrl('/outfits');
    await settle();
    expect(page().querySelector('app-outfit-card')).not.toBeNull();
    expect(button('Save to favorites')).toBeUndefined();
  });
});
