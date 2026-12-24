import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Session } from '../auth/session';
import { OutfitItems } from '../outfits/outfit-items';
import { WardrobeStore } from '../wardrobe/wardrobe-store';
import { FavoritesStore } from './favorites-store';

@Component({
  selector: 'app-favorites-page',
  imports: [RouterLink, OutfitItems],
  templateUrl: './favorites-page.html',
  styleUrl: './favorites-page.css',
})
export class FavoritesPage {
  readonly #favorites = inject(FavoritesStore);
  readonly #wardrobe = inject(WardrobeStore);
  protected readonly session = inject(Session);

  // The page needs both lists: a favorite only stores the ids of its items.
  protected readonly failed = computed(() => this.#favorites.failed() || this.#wardrobe.failed());
  protected readonly isLoading = computed(
    () => this.#favorites.isLoading() || this.#wardrobe.isLoading(),
  );

  protected readonly outfits = computed(() =>
    this.#favorites.outfits().map(({ id, name, occasion, itemIds }) => {
      // Follows the saved order: top, bottom, shoes, coat. Items that are gone are left out.
      const items = itemIds.flatMap(
        (itemId) => this.#wardrobe.items().find((item) => item.id === itemId) ?? [],
      );
      return { id, name, occasion, items, isIncomplete: items.length < itemIds.length };
    }),
  );

  protected readonly removeFailed = signal(false);

  protected reload(): void {
    this.#favorites.reload();
    this.#wardrobe.reload();
  }

  protected async remove(id: string): Promise<void> {
    this.removeFailed.set(false);
    try {
      await this.#favorites.remove(id);
    } catch (error) {
      console.error(error);
      this.removeFailed.set(true);
    }
  }
}
