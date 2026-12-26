import { DOCUMENT, effect, inject, Service, signal } from '@angular/core';

const STORAGE_KEY = 'stylesync-theme';

export const THEMES = ['elegant', 'soft', 'luxe'] as const;
export type Theme = (typeof THEMES)[number];

/** The look the user chose. The colors of each look are in styles.css. */
@Service()
export class ThemeStore {
  readonly #document = inject(DOCUMENT);
  readonly #theme = signal(loadTheme());
  readonly theme = this.#theme.asReadonly();

  constructor() {
    // styles.css looks for this attribute: <html data-theme="soft">
    effect(() => {
      this.#document.documentElement.dataset['theme'] = this.#theme();
    });
  }

  choose(theme: Theme): void {
    this.#theme.set(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // The browser may block storage. The look then lasts until the page is closed.
    }
  }
}

/** The look from last time, or the first one when there is none. */
function loadTheme(): Theme {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return THEMES.find((theme) => theme === saved) ?? THEMES[0];
  } catch {
    return THEMES[0];
  }
}
