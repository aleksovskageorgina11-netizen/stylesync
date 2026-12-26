import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../app.config';
import { SUPABASE } from '../shared/supabase';
import { FakeSupabase, row } from '../testing/fake-supabase';
import { greeting } from './greeting';

describe('Dashboard', () => {
  let database: FakeSupabase;
  let harness: RouterTestingHarness;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 24) });
    database = new FakeSupabase();
    database.rows = [
      ['jumper', 'top'],
      ['shirt', 'top'],
      ['jeans', 'bottom'],
      ['boots', 'shoes'],
      ['coat', 'outerwear'],
    ].map(([id, category]) =>
      row({
        id,
        name: id,
        category,
        seasons: ['winter'],
        occasions: ['casual'],
        warmth: id === 'shirt' ? 2 : 4,
      }),
    );
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClientTesting(),
        { provide: SUPABASE, useValue: database.client },
      ],
    });
  });

  afterEach(() => vi.useRealTimers());

  const page = () => harness.fixture.nativeElement as HTMLElement;
  const forecast = () =>
    TestBed.inject(HttpTestingController).expectOne((r) => r.url.endsWith('/forecast'));

  async function open(): Promise<void> {
    harness = await RouterTestingHarness.create('/dashboard');
    await new Promise((resolve) => setTimeout(resolve, 20));
    harness.detectChanges();
  }

  it('suggests two outfits for the real weather, best first', async () => {
    await open();
    forecast().flush({ current: { temperature_2m: 2, weather_code: 0 } });
    await harness.fixture.whenStable();
    const cards = [...page().querySelectorAll('app-outfit-card')].map((card) => card.textContent);
    expect(cards).toHaveLength(2);
    expect(cards[0]).toContain('Wear this today');
    expect(cards[0]).toContain('jumper');
    expect(cards[1]).toContain('shirt');
  });

  it('shows only the best outfit large', async () => {
    await open();
    forecast().flush({ current: { temperature_2m: 2, weather_code: 0 } });
    await harness.fixture.whenStable();
    const lists = [...page().querySelectorAll('app-outfit-items ul')];
    expect(lists.map((list) => list.classList.contains('featured'))).toEqual([true, false]);
  });

  it('greets the user with the date', async () => {
    await open();
    expect(page().querySelector('.welcome')?.textContent).toContain('Thursday, 24 December');
    const at = (hour: number) => greeting(new Date(2026, 11, 24, hour));
    expect([4, 5, 11, 12, 17, 18].map(at)).toEqual([
      'Good evening',
      'Good morning',
      'Good morning',
      'Good afternoon',
      'Good afternoon',
      'Good evening',
    ]);
  });

  it('does not guess an outfit before the weather is known', async () => {
    await open();
    expect(page().textContent).toContain('Loading the weather');
    expect(page().querySelector('app-outfit-card')).toBeNull();
  });

  it('offers to plan by hand when the weather cannot be loaded', async () => {
    await open();
    forecast().error(new ProgressEvent('offline'));
    await harness.fixture.whenStable();
    expect(page().textContent).toContain('entering the temperature yourself');
  });

  it('uses whole degrees: 14.6 counts as 15, so no coat is needed', async () => {
    await open();
    forecast().flush({ current: { temperature_2m: 14.6, weather_code: 0 } });
    await harness.fixture.whenStable();
    const cards = page().querySelectorAll('app-outfit-card');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards[0].textContent).not.toContain('coat');
  });

  it('names what is missing for this weather', async () => {
    database.rows = database.rows.filter((item) => item['category'] !== 'shoes');
    await open();
    forecast().flush({ current: { temperature_2m: 2, weather_code: 0 } });
    await harness.fixture.whenStable();
    expect(page().textContent).toContain('still needs: shoes.');
  });

  it('counts the clothes and the favorites', async () => {
    database.favorites = [{ id: 'f', name: 'x', occasion: 'casual', item_ids: ['jumper'] }];
    await open();
    expect([...page().querySelectorAll('strong')].map((s) => s.textContent)).toEqual([
      'Skopje',
      '5',
      '1',
    ]);
  });
});
