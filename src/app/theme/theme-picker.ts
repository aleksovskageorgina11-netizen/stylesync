import { Component, inject } from '@angular/core';
import { THEMES, ThemeStore } from './theme-store';

/** Lets the user choose a look that fits their mood. */
@Component({
  selector: 'app-theme-picker',
  templateUrl: './theme-picker.html',
  styleUrl: './theme-picker.css',
})
export class ThemePicker {
  protected readonly store = inject(ThemeStore);
  protected readonly themes = THEMES;
}
