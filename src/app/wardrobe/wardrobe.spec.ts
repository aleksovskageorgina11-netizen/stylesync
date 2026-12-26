import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../app.config';
import { SUPABASE } from '../shared/supabase';
import { FakeSupabase, row } from '../testing/fake-supabase';

describe('Wardrobe pages', () => {
  let database: FakeSupabase;
  let harness: RouterTestingHarness;

  beforeEach(() => {
    database = new FakeSupabase();
    database.loggedIn = true;
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, { provide: SUPABASE, useValue: database.client }],
    });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => vi.restoreAllMocks());

  async function open(url: string): Promise<void> {
    harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();
  }

  const page = () => harness.fixture.nativeElement as HTMLElement;
  const names = () => [...page().querySelectorAll('li h2')].map((h) => h.textContent?.trim());

  /** Finds a field by its visible label, the way a person does. */
  function field(label: string): HTMLInputElement {
    const match = [...page().querySelectorAll('label')].find(
      (l) => l.firstChild?.textContent?.trim() === label || l.textContent?.trim() === label,
    );
    if (!match?.control) throw new Error(`No field called ${label}`);
    return match.control as HTMLInputElement;
  }

  async function change(label: string, value: string): Promise<void> {
    field(label).value = value;
    field(label).dispatchEvent(new Event('input'));
    field(label).dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
  }

  async function submit(): Promise<void> {
    page()
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 20));
    await harness.fixture.whenStable();
  }

  it('says so when the wardrobe is empty', async () => {
    await open('/wardrobe');
    expect(page().textContent).toContain('There are no clothes here yet');
  });

  it('shows an error, and loads the clothes on "Try again"', async () => {
    database.error = new Error('offline');
    await open('/wardrobe');
    expect(page().querySelector('[role=alert]')?.textContent).toContain('could not be loaded');

    database.error = null;
    database.rows = [row()];
    page().querySelector('button')!.click();
    await harness.fixture.whenStable();
    expect(names()).toEqual(['Navy blazer']);
  });

  it('reads the filters from the address', async () => {
    database.rows = [row(), row({ id: '2', name: 'White shirt', color: 'white' })];
    await open('/wardrobe?color=white');
    expect(names()).toEqual(['White shirt']);
    expect(field('Color').value).toBe('white');
  });

  it('writes a chosen filter to the address and keeps the others', async () => {
    database.rows = [row(), row({ id: '2', name: 'White shirt', color: 'white' })];
    await open('/wardrobe?season=autumn');
    await change('Color', 'navy');
    expect(TestBed.inject(Router).url).toBe('/wardrobe?season=autumn&color=navy');
    expect(names()).toEqual(['Navy blazer']);
  });

  it('says so when an item does not exist', async () => {
    database.rows = [row()];
    await open('/wardrobe/99');
    expect(page().querySelector('h1')?.textContent).toBe('Item not found');
  });

  it('lists every problem and saves nothing when the form is empty', async () => {
    await open('/wardrobe/new');
    await submit();
    const errors = [...page().querySelectorAll('.error')].map((e) => e.textContent?.trim());
    expect(errors.filter(Boolean)).toEqual([
      'Give the item a name.',
      'Choose a category.',
      'Choose a color.',
      'Choose a style.',
      'Choose how warm it is.',
      'Choose at least one season.',
      'Choose at least one occasion.',
    ]);
    expect(database.inserted).toEqual([]);
  });

  async function fillIn(): Promise<void> {
    await open('/wardrobe/new');
    await change('Name', ' Rain coat ');
    await change('Category', 'outerwear');
    await change('Main color', 'beige');
    await change('Style', 'old money');
    await change('Warmth', '4');
    for (const label of ['spring', 'autumn', 'casual', 'sport', 'Waterproof']) field(label).click();
  }

  it('saves a complete item and returns to the wardrobe', async () => {
    await fillIn();
    await submit();
    expect(database.inserted).toEqual([
      {
        name: 'Rain coat',
        category: 'outerwear',
        color: 'beige',
        style: 'old money',
        warmth: 4,
        waterproof: true,
        seasons: ['spring', 'autumn'],
        occasions: ['casual', 'sport'],
        image_url: null,
      },
    ]);
    expect(TestBed.inject(Router).url).toBe('/wardrobe');
  });

  it('keeps the form open with a message when saving fails', async () => {
    await fillIn();
    database.error = new Error('offline');
    await submit();
    expect(page().querySelector('[role=alert]')?.textContent).toContain('could not be saved');
    expect(field('Name').value).toBe(' Rain coat ');
  });

  const press = async (text: string): Promise<void> => {
    [...page().querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!.click();
    await new Promise((resolve) => setTimeout(resolve, 20));
    await harness.fixture.whenStable();
  };
  const url = () => TestBed.inject(Router).url;
  const photo = 'https://example.com/clothes/blazer.jpg';

  it('opens the edit form with the saved values', async () => {
    database.rows = [row({ waterproof: true, occasions: ['business', 'sport'] })];
    await open('/wardrobe/1/edit');
    expect(page().querySelector('h1')?.textContent).toBe('Edit item');
    expect(
      ['Name', 'Category', 'Main color', 'Style', 'Warmth'].map((l) => field(l).value),
    ).toEqual(['Navy blazer', 'outerwear', 'navy', 'elegant', '3']);
    const checked = [...page().querySelectorAll('input:checked')].map((box) =>
      box.closest('label')?.textContent?.trim(),
    );
    expect(checked).toEqual(['autumn', 'business', 'sport', 'Waterproof']);
  });

  it('saves only the edited item, keeps its photo and returns to it', async () => {
    database.rows = [row({ image_url: photo }), row({ id: '2', name: 'White shirt' })];
    await open('/wardrobe/1/edit');
    await change('Name', 'Blue blazer');
    field('winter').click();
    await submit();
    expect(database.rows).toEqual([
      row({ image_url: photo, name: 'Blue blazer', seasons: ['autumn', 'winter'] }),
      row({ id: '2', name: 'White shirt' }),
    ]);
    expect(database.inserted).toEqual([]);
    expect(database.deletedPhotos).toEqual([]);
    expect(url()).toBe('/wardrobe/1');
    expect(page().querySelector('h1')?.textContent).toBe('Blue blazer');
  });

  it('says so when the database refuses an edit', async () => {
    database.rows = [row()];
    database.blocksChanges = true;
    await open('/wardrobe/1/edit');
    await submit();
    expect(page().querySelector('[role=alert]')?.textContent).toContain('could not be saved');
    expect(url()).toBe('/wardrobe/1/edit');
  });

  it('does not offer a form for an item that does not exist', async () => {
    database.rows = [row()];
    await open('/wardrobe/99/edit');
    expect(page().querySelector('h1')?.textContent).toBe('Item not found');
    expect(page().querySelector('form')).toBeNull();
  });

  it('deletes an item and its photo after a yes', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    database.rows = [row({ image_url: photo }), row({ id: '2', name: 'White shirt' })];
    await open('/wardrobe/1');
    await press('Delete');
    expect(url()).toBe('/wardrobe');
    expect(names()).toEqual(['White shirt']);
    expect(database.deletedPhotos).toEqual(['blazer.jpg']);
  });

  it('keeps the item after a no', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    database.rows = [row()];
    await open('/wardrobe/1');
    await press('Delete');
    expect(database.rows).toEqual([row()]);
    expect(url()).toBe('/wardrobe/1');
  });

  it('says so when the database refuses to delete, and keeps the photo', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    database.rows = [row({ image_url: photo })];
    database.blocksChanges = true;
    await open('/wardrobe/1');
    await press('Delete');
    expect(page().querySelector('[role=alert]')?.textContent).toContain('could not be deleted');
    expect(database.deletedPhotos).toEqual([]);
  });
});
