import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';
import { appConfig } from './app.config';
import { SUPABASE } from './shared/supabase';
import { FakeSupabase, row } from './testing/fake-supabase';

describe('StyleSync navigation', () => {
  beforeEach(() => {
    const database = new FakeSupabase();
    database.loggedIn = true;
    database.rows = [row({ id: '42', name: 'Navy blazer' })];
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClientTesting(),
        { provide: SUPABASE, useValue: database.client },
      ],
    });
  });

  // Opens an address and returns the heading the user sees.
  async function headingAt(url: string): Promise<string | undefined> {
    const harness = await RouterTestingHarness.create(url);
    // Lets the fake database answer. The weather is never answered, so whenStable would not end.
    await new Promise((resolve) => setTimeout(resolve, 20));
    harness.detectChanges();
    return harness.routeNativeElement?.querySelector('h1')?.textContent?.trim();
  }

  it('sends the empty address to the dashboard', async () => {
    expect(await headingAt('/')).toMatch(/^Good (morning|afternoon|evening)$/);
    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });

  it('passes the id from the address to the item page', async () => {
    expect(await headingAt('/wardrobe/42')).toBe('Navy blazer');
  });

  it('opens the form at /wardrobe/new, not an item called "new"', async () => {
    expect(await headingAt('/wardrobe/new')).toBe('Add an item');
  });

  it('shows the not found page for an unknown address', async () => {
    expect(await headingAt('/no/such/page')).toBe('Page not found');
  });

  it('has a menu link to every main page', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const addresses = [...page.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
    expect(addresses).toEqual(['/dashboard', '/wardrobe', '/outfits', '/favorites']);
  });
});
