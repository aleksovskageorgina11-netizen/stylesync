import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WARMTH_LABELS } from './clothing-item';
import { ColorSwatch } from './color-swatch';
import { ItemPhoto } from './item-photo';
import { WardrobeStore } from './wardrobe-store';

@Component({
  selector: 'app-item-detail',
  imports: [RouterLink, ColorSwatch, ItemPhoto],
  templateUrl: './item-detail.html',
  styleUrl: './item-detail.css',
})
export class ItemDetail {
  protected readonly store = inject(WardrobeStore);

  // Filled in from the address: /wardrobe/42 gives id = '42' (withComponentInputBinding).
  readonly id = input.required<string>();

  protected readonly item = computed(() => this.store.items().find((i) => i.id === this.id()));
  protected readonly warmth = computed(() => WARMTH_LABELS[(this.item()?.warmth ?? 1) - 1]);
}
