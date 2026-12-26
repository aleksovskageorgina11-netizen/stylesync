import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../app.config';
import { SUPABASE } from '../shared/supabase';
import { FakeSupabase, row } from '../testing/fake-supabase';
import { addDays, isoDate } from './dates';

describe('Packing page', () => {
  let database: FakeSupabase;
  let harness: RouterTestingHarness;

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 30) });
    database = new FakeSupabase();
    database.rows = [
      ['jumper', 'top'],
      ['shirt', 'top'],
      ['jeans', 'bottom'],
      ['boots', 'shoes'],
      ['coat', 'outerwear'],
    ].map(([id, category]) =>
      row({ id, name: id, category, seasons: ['winter'], occasions: ['casual'], warmth: 4 }),
    );
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClientTesting(),
        { provide: SUPABASE, useValue: database.client },
      ],
    });
    harness = await RouterTestingHarness.create('/packing');
  });

  afterEach(() => vi.useRealTimers());

  const page = () => harness.fixture.nativeElement as HTMLElement;
  const http = () => TestBed.inject(HttpTestingController);
  const isForecast = (r: { url: string }) => r.url.endsWith('/forecast');

  async function change(id: string, value: string): Promise<void> {
    const field = page().querySelector<HTMLInputElement>(`#${id}`)!;
    field.value = value;
    ['input', 'change', 'blur'].forEach((name) => field.dispatchEvent(new Event(name)));
    harness.detectChanges();
  }

  async function chooseOslo(): Promise<void> {
    page().querySelector<HTMLInputElement>('#city')!.value = 'Oslo';
    page()
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    harness.detectChanges();
    http()
      .expectOne((r) => r.url.endsWith('/search'))
      .flush({ results: [{ name: 'Oslo', country: 'Norway', latitude: 59.9, longitude: 10.7 }] });
    await harness.fixture.whenStable();
    [...page().querySelectorAll('button')]
      .find((b) => b.textContent?.trim() === 'Oslo, Norway')!
      .click();
    harness.detectChanges();
  }

  const daily = {
    time: ['2026-12-31', '2027-01-01'],
    temperature_2m_min: [-3, 0],
    temperature_2m_max: [1, 4],
    weather_code: [71, 0],
  };

  it('plans each day and lists every piece once', async () => {
    await change('days', '2');
    await chooseOslo();
    const request = http().expectOne(isForecast);
    const { params } = request.request;
    expect(params.get('latitude')).toBe('59.9');
    expect([params.get('start_date'), params.get('end_date')]).toEqual([
      '2026-12-31',
      '2027-01-01',
    ]);
    request.flush({ daily });
    await harness.fixture.whenStable();

    const days = [...page().querySelectorAll('.day')].map((d) => d.textContent ?? '');
    expect(days).toHaveLength(2);
    expect(days[0]).toContain('Thursday, 31 December');
    expect(days[0].replace(/\s+/g, ' ')).toContain('-3 to 1°C, snow');
    expect(days[0]).toContain('jumper');
    expect(days[1]).toContain('shirt');
    expect(page().querySelector('.suitcase h2')?.textContent).toBe('Pack 5 pieces');
    const list = [...page().querySelectorAll('.suitcase label')].map((l) => l.textContent?.trim());
    expect(list).toEqual(['jumper', 'jeans', 'boots', 'coat', 'shirt']);
  });

  it('uses the middle of the lowest and highest temperature', async () => {
    await chooseOslo();
    // The middle of 8 and 18 is 13, so a coat is needed. At 18 it would not be.
    // These are autumn clothes, and this wardrobe has only winter clothes.
    http()
      .expectOne(isForecast)
      .flush({
        daily: {
          time: ['2026-12-31'],
          temperature_2m_min: [8],
          temperature_2m_max: [18],
          weather_code: [0],
        },
      });
    await harness.fixture.whenStable();
    expect(page().textContent).toContain('still needs: a top, a bottom, shoes, a coat or jacket.');
    expect(page().querySelector('.suitcase')).toBeNull();
  });

  it('asks for no forecast while the trip is not valid', async () => {
    await change('first-day', '2027-01-09');
    await change('days', '8');
    await chooseOslo();
    http().expectNone(isForecast);
    const errors = [...page().querySelectorAll('.error')].map((e) => e.textContent);
    expect(errors).toEqual(['The trip must start in the next 9 days.', 'Enter at most 7 days.']);

    await change('first-day', '2027-01-08');
    await change('days', '7');
    http().expectOne(isForecast);
  });

  it('offers to try again when the forecast cannot be loaded', async () => {
    await chooseOslo();
    http().expectOne(isForecast).error(new ProgressEvent('offline'));
    await harness.fixture.whenStable();
    expect(page().querySelector('[role=alert]')?.textContent).toContain('could not be loaded');
  });
});

describe('dates', () => {
  it('crosses the end of a month and a year', () => {
    expect(isoDate(addDays(new Date(2026, 11, 30), 3))).toBe('2027-01-02');
  });
});
