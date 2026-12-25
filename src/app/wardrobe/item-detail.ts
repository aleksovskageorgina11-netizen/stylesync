import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Session } from '../auth/session';
import { ClothingItem, WARMTH_LABELS } from './clothing-item';
import { ColorSwatch } from './color-swatch';
import { ItemMissing } from './item-missing';
import { ItemPhoto } from './item-photo';
import { WardrobeStore } from './wardrobe-store';

@Component({
  selector: 'app-item-detail',
  imports: [RouterLink, ColorSwatch, ItemMissing, ItemPhoto],
  templateUrl: './item-detail.html',
  styleUrl: './item-detail.css',
})
export class ItemDetail {
  readonly #store = inject(WardrobeStore);
  readonly #router = inject(Router);
  protected readonly session = inject(Session);

  // Filled in from the address: /wardrobe/42 gives id = '42' (withComponentInputBinding).
  readonly id = input.required<string>();

  protected readonly item = computed(() => this.#store.find(this.id()));
  protected readonly warmth = computed(() => WARMTH_LABELS[(this.item()?.warmth ?? 1) - 1]);

  protected readonly deleting = signal(false);
  protected readonly deleteFailed = signal(false);

  protected async remove(item: ClothingItem): Promise<void> {
    if (!confirm(`Delete "${item.name}"? This cannot be undone.`)) return;
    this.deleting.set(true);
    this.deleteFailed.set(false);
    try {
      await this.#store.remove(item);
      await this.#router.navigate(['/wardrobe']);
    } catch (error) {
      console.error(error);
      this.deleteFailed.set(true);
    }
    this.deleting.set(false);
  }
}
