import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from '../app';
import { appConfig } from '../app.config';
import { SUPABASE } from '../shared/supabase';
import { FakeSupabase, row } from '../testing/fake-supabase';

describe('Logging in', () => {
  let database: FakeSupabase;
  let fixture: ComponentFixture<App>;

  beforeEach(() => {
    database = new FakeSupabase();
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, { provide: SUPABASE, useValue: database.client }],
    });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => vi.restoreAllMocks());

  const page = () => fixture.nativeElement as HTMLElement;
  const url = () => TestBed.inject(Router).url;
  const buttons = () =>
    [...page().querySelectorAll('a, button')].map((element) => element.textContent?.trim());

  /** Opens an address in the whole app, menu included. */
  async function open(address: string): Promise<void> {
    fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl(address);
    await fixture.whenStable();
  }

  async function logIn(): Promise<void> {
    for (const [id, value] of [
      ['email', 'me@example.com'],
      ['password', 'secret'],
    ]) {
      const field = page().querySelector<HTMLInputElement>(`#${id}`)!;
      field.value = value;
      field.dispatchEvent(new Event('input'));
    }
    page()
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 20));
    await fixture.whenStable();
  }

  it('lets a visitor look at the wardrobe, but does not offer to add clothes', async () => {
    await open('/wardrobe');
    expect(page().querySelector('h1')?.textContent).toBe('Wardrobe');
    expect(buttons()).toContain('Log in');
    expect(buttons()).not.toContain('Add an item');
  });

  it('does not let a visitor edit or delete an item', async () => {
    database.rows = [row()];
    await open('/wardrobe/1');
    expect(page().querySelector('h1')?.textContent).toBe('Navy blazer');
    expect(buttons()).not.toContain('Edit');
    expect(buttons()).not.toContain('Delete');

    await open('/wardrobe/1/edit');
    expect(url()).toBe('/login?returnUrl=%2Fwardrobe%2F1%2Fedit');
  });

  it('sends a visitor from the form to the login page, and back after logging in', async () => {
    await open('/wardrobe/new');
    expect(url()).toBe('/login?returnUrl=%2Fwardrobe%2Fnew');
    await logIn();
    expect(url()).toBe('/wardrobe/new');
  });

  it('opens the form directly when an earlier login is remembered', async () => {
    database.loggedIn = true;
    await open('/wardrobe/new');
    expect(url()).toBe('/wardrobe/new');
  });

  it('stays on the page and explains a wrong password', async () => {
    database.loginError = { code: 'invalid_credentials' };
    await open('/login');
    await logIn();
    expect(page().querySelector('[role=alert]')?.textContent).toBe(
      'The email or password is not correct.',
    );
    expect(url()).toBe('/login');
  });

  it('does not blame the password when something else went wrong', async () => {
    database.loginError = { code: 'unexpected_failure' };
    await open('/login');
    await logIn();
    expect(page().querySelector('[role=alert]')?.textContent).toContain('internet connection');
  });

  it('hides the owner buttons after logging out', async () => {
    database.loggedIn = true;
    await open('/wardrobe');
    expect(buttons()).toContain('Add an item');
    [...page().querySelectorAll('button')].find((b) => b.textContent === 'Log out')!.click();
    await fixture.whenStable();
    expect(buttons()).toContain('Log in');
    expect(buttons()).not.toContain('Add an item');
  });
});
