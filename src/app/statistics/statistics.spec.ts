import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../app.config';
import { SUPABASE } from '../shared/supabase';
import { FakeSupabase, row } from '../testing/fake-supabase';

describe('Statistics page', () => {
  let database: FakeSupabase;
  let harness: RouterTestingHarness;

  const item = (id: string, category: string, color: string, occasions: string[]) =>
    row({ id, name: id, category, color, occasions, seasons: ['autumn', 'winter'] });

  beforeEach(() => {
    database = new FakeSupabase();
    database.rows = [
      item('shirt', 'top', 'white', ['casual', 'formal']),
      item('jumper', 'top', 'black', ['casual']),
      item('jeans', 'bottom', 'blue', ['casual']),
      item('dress', 'dress', 'black', ['formal']),
      item('boots', 'shoes', 'black', ['casual']),
      item('heels', 'shoes', 'white', ['formal']),
      item('coat', 'outerwear', 'beige', ['casual']),
      item('jacket', 'outerwear', 'gray', ['casual']),
    ];
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClientTesting(),
        { provide: SUPABASE, useValue: database.client },
      ],
    });
  });

  const page = () => harness.fixture.nativeElement as HTMLElement;
  const texts = (selector: string) =>
    [...page().querySelectorAll(selector)].map((e) => e.textContent?.replace(/\s+/g, ' ').trim());
  const list = (title: string) =>
    [...page().querySelectorAll('app-bar-list')].find(
      (l) => l.querySelector('h2')?.textContent === title,
    )!;
  const rows = (title: string) =>
    [...list(title).querySelectorAll('li')].map(
      (li) => `${li.querySelector('a')?.textContent} ${li.querySelector('span')?.textContent}`,
    );

  async function open(): Promise<void> {
    harness = await RouterTestingHarness.create('/statistics');
    await new Promise((resolve) => setTimeout(resolve, 20));
    harness.detectChanges();
  }

  it('shows the totals', async () => {
    await open();
    // 2 tops with 1 bottom, and 1 dress, are 3 outfits. Each goes with 2 pairs of shoes.
    expect(texts('.totals li')).toEqual([
      '8 pieces',
      '6 possible outfits, before coats and bags',
      'black is the main color',
    ]);
  });

  it('counts each group, most first', async () => {
    await open();
    expect(rows('Colors')).toEqual(['black 3', 'white 2', 'gray 1', 'beige 1', 'blue 1']);
    expect(rows('Categories')[0]).toBe('top 2');
    expect(rows('Occasions')).toEqual(['casual 6', 'formal 3']);
    expect(rows('Seasons')).toEqual(['autumn 8', 'winter 8']);
    const bars = [...list('Colors').querySelectorAll<HTMLElement>('.bar')];
    expect(bars[0].style.width).toBe('100%');
    expect(parseFloat(bars[1].style.width)).toBeCloseTo(66.67, 1);
  });

  it('names what each occasion still needs', async () => {
    await open();
    const text = page().textContent?.replace(/\s+/g, ' ');
    expect(text).toContain('formal still needs a coat or jacket.');
    expect(text).toContain('sport still needs a top, a bottom, shoes, a coat or jacket.');
    expect(text).not.toContain('casual still needs');
  });

  it('opens the wardrobe with only the chosen items', async () => {
    await open();
    list('Colors').querySelector('a')!.click();
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/wardrobe?color=black');
  });

  it('says so when the wardrobe is empty', async () => {
    database.rows = [];
    await open();
    expect(page().textContent).toContain('nothing to count yet');
  });

  it('shows an error when the clothes cannot be loaded', async () => {
    database.error = new Error('offline');
    await open();
    expect(page().querySelector('[role=alert]')?.textContent).toContain('could not be loaded');
  });
});
