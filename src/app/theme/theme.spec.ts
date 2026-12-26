import { TestBed } from '@angular/core/testing';
import { ThemePicker } from './theme-picker';

describe('ThemePicker', () => {
  beforeEach(() => localStorage.clear());

  async function open(): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(ThemePicker);
    await fixture.whenStable();
    return fixture.nativeElement;
  }
  const look = () => document.documentElement.dataset['theme'];
  const pressed = (page: HTMLElement) =>
    [...page.querySelectorAll('[aria-pressed=true]')].map((b) => b.textContent?.trim());

  it('starts with the elegant look', async () => {
    expect(pressed(await open())).toEqual(['elegant']);
    expect(look()).toBe('elegant');
  });

  it('changes the look and remembers it', async () => {
    const page = await open();
    [...page.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'luxe')!.click();
    await new Promise((resolve) => setTimeout(resolve));
    expect(look()).toBe('luxe');

    TestBed.resetTestingModule();
    expect(pressed(await open())).toEqual(['luxe']);
  });

  it('ignores a saved look that does not exist', async () => {
    localStorage.setItem('stylesync-theme', 'neon');
    expect(pressed(await open())).toEqual(['elegant']);
  });
});
