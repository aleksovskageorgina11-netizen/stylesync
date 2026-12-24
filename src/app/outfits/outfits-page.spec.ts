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
      providers: [...appConfig.providers, { provide: SUPABASE, useValue: database.client }],
    });
  });

  afterEach(() => vi.useRealTimers());

  async function open(): Promise<void> {
    harness = await RouterTestingHarness.create('/outfits');
    await harness.fixture.whenStable();
  }

  const page = () => harness.fixture.nativeElement as HTMLElement;
  /** The names of the pieces in each suggested outfit. */
  const outfits = () =>
    [...page().querySelectorAll('app-outfit-card')].map((card) =>
      [...card.querySelectorAll('.items a')].map((a) => a.textContent).join('+'),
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
});
