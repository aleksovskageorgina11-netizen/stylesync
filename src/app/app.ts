import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Session } from './auth/session';
import { ThemePicker } from './theme/theme-picker';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ThemePicker],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly session = inject(Session);
  readonly #router = inject(Router);

  protected readonly links = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/wardrobe', label: 'Wardrobe' },
    { path: '/outfits', label: 'Outfits' },
    { path: '/favorites', label: 'Favorites' },
  ];

  protected async logOut(): Promise<void> {
    await this.session.logOut();
    await this.#router.navigate(['/wardrobe']);
  }
}
