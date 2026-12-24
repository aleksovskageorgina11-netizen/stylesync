import { Component, computed, inject, input, signal } from '@angular/core';
import { ClothingItem, Occasion } from '../wardrobe/clothing-item';
import { FavoritesStore } from './favorites-store';

/** Saves an outfit to the favorites, and shows when it is already there. */
@Component({
  selector: 'app-save-button',
  templateUrl: './save-button.html',
})
export class SaveButton {
  readonly #store = inject(FavoritesStore);

  readonly items = input.required<readonly ClothingItem[]>();
  readonly occasion = input.required<Occasion>();

  protected readonly saved = computed(() => this.#store.isSaved(this.items()));
  protected readonly saving = signal(false);
  protected readonly failed = signal(false);

  protected async save(): Promise<void> {
    this.saving.set(true);
    this.failed.set(false);
    try {
      await this.#store.add(this.items(), this.occasion());
    } catch (error) {
      console.error(error);
      this.failed.set(true);
    }
    this.saving.set(false);
  }
}
