import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from '../app.config';
import { SUPABASE } from '../shared/supabase';
import { FakeSupabase, row } from '../testing/fake-supabase';

describe('Outfits page', () => {
  let database: FakeSupabase;
  let harness: RouterTestingHarness;

  const item = (id: string, category: string, changes: Record<string, unknown> = {}) =>
    row({
      id,
      name: id,
      category,
      color: 'black',
      seasons: ['winter'],
      occasions: ['casual'],
      warmth: 4,
      ...changes,
    });

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 24) });
    database = new FakeSupabase();
    database.rows = [
      item('jumper', 'top'),
      item('blouse', 'top', { occasions: ['formal'] }),
      item('jeans', 'bottom'),
      item('boots', 'shoes'),
      item('coat', 'outerwear'),
    ];
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClientTesting(),
        { provide: SUPABASE, useValue: database.client },
      ],
    });
  });

  afterEach(() => vi.useRealTimers());

  async function open(): Promise<void> {
    harness = await RouterTestingHarness.create('/outfits');
    await answerWeather(5, 0);
  }

  /** Answers the waiting weather request, and returns the address it was sent to. */
  async function answerWeather(temperature: number, code: number): Promise<string> {
    const request = TestBed.inject(HttpTestingController).expectOne((r) =>
      r.url.endsWith('/forecast'),
    );
    request.flush({ current: { temperature_2m: temperature, weather_code: code } });
    await harness.fixture.whenStable();
    return request.request.urlWithParams;
  }

  const temperature = () => page().querySelector<HTMLInputElement>('#temperature')!.value;
  const wet = () => page().querySelector<HTMLInputElement>('input[type=checkbox]')!.checked;
  const click = (text: string) =>
    [...page().querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!.click();

  const page = () => harness.fixture.nativeElement as HTMLElement;
  /** The names of the pieces in each suggested outfit. */
  const outfits = () =>
    [...page().querySelectorAll('app-outfit-card')].map((card) =>
      [...card.querySelectorAll('li a')].map((a) => a.textContent).join('+'),
    );

  async function change(id: string, value: string): Promise<void> {
    const field = page().querySelector<HTMLInputElement>(`#${id}`)!;
    field.value = value;
    field.dispatchEvent(new Event('input'));
    field.dispatchEvent(new Event('change'));
    field.dispatchEvent(new Event('blur'));
    await harness.fixture.whenStable();
  }

  it('suggests outfits from the wardrobe, best first, with reasons', async () => {
    await open();
    expect(outfits()).toEqual(['jumper+jeans+boots+coat', 'blouse+jeans+boots+coat']);
    expect(page().textContent).toContain('Not marked as casual: blouse.');
  });

  it('changes the order when the occasion changes', async () => {
    await open();
    await change('occasion', 'formal');
    expect(outfits()[0]).toBe('blouse+jeans+boots+coat');
  });

  it('shows three more outfits with each click, until there are no more', async () => {
    database.rows = [
      ...['a', 'b', 'c', 'd', 'e'].map((name) => item(name, 'top')),
      item('jeans', 'bottom'),
      item('boots', 'shoes'),
      item('coat', 'outerwear'),
    ];
    await open();
    const first = outfits();
    expect(first).toHaveLength(3);

    click('Show more outfits');
    await harness.fixture.whenStable();
    expect(outfits()).toHaveLength(5);
    expect(outfits().slice(0, 3)).toEqual(first);
    expect(page().textContent).toContain('Outfits shown: 5');
    expect(page().textContent).not.toContain('Show more outfits');

    await change('occasion', 'sport');
    expect(outfits()).toHaveLength(3);
  });

  it('leaves out the coat when it gets warmer', async () => {
    await open();
    await change('temperature', '15');
    expect(outfits()[0]).toBe('jumper+jeans+boots');
  });

  it('names what is missing', async () => {
    database.rows = [item('jumper', 'top'), item('jeans', 'bottom')];
    await open();
    expect(outfits()).toEqual([]);
    expect(page().textContent).toContain('still needs: shoes, a coat or jacket.');
  });

  it('asks for a temperature instead of guessing one', async () => {
    await open();
    await change('temperature', '');
    expect(page().querySelector('.error')?.textContent).toBe('Enter the temperature.');
    expect(outfits()).toEqual([]);
  });

  it('shows an error when the clothes cannot be loaded', async () => {
    database.error = new Error('offline');
    await open();
    expect(page().querySelector('[role=alert]')?.textContent).toContain('could not be loaded');
  });

  it('starts with the real weather, rounded to whole degrees', async () => {
    harness = await RouterTestingHarness.create('/outfits');
    const address = await answerWeather(2.6, 71);
    expect(address).toContain('latitude=41.9965');
    expect(temperature()).toBe('3');
    expect(wet()).toBe(true);
    expect(page().textContent).toContain('2.6°C, snow');
  });

  it('loads the weather for another city, keeps the occasion and remembers the city', async () => {
    await open();
    await change('occasion', 'formal');
    click('Change city');
    await harness.fixture.whenStable();
    page().querySelector<HTMLInputElement>('#city')!.value = ' Oslo ';
    page()
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    harness.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const search = http.expectOne((r) => r.url.endsWith('/search'));
    expect(search.request.params.get('name')).toBe('Oslo');
    search.flush({
      results: [{ name: 'Oslo', country: 'Norway', latitude: 59.9, longitude: 10.7 }],
    });
    await harness.fixture.whenStable();
    click('Oslo, Norway');
    harness.detectChanges();
    expect(await answerWeather(-8, 0)).toContain('latitude=59.9');

    expect(temperature()).toBe('-8');
    expect(page().querySelector<HTMLSelectElement>('#occasion')!.value).toBe('formal');
    expect(localStorage.getItem('stylesync-city')).toContain('Oslo');
  });

  it('still suggests outfits when the weather cannot be loaded', async () => {
    harness = await RouterTestingHarness.create('/outfits');
    TestBed.inject(HttpTestingController)
      .expectOne((r) => r.url.endsWith('/forecast'))
      .error(new ProgressEvent('offline'));
    await harness.fixture.whenStable();
    expect(page().textContent).toContain('The weather could not be loaded.');
    await change('temperature', '4');
    expect(outfits()[0]).toBe('jumper+jeans+boots+coat');
  });
});
