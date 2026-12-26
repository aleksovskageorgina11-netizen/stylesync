import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORY_NAMES } from '../outfits/missing-pieces';
import { Category, CATEGORIES, COLORS, OCCASIONS, SEASONS } from '../wardrobe/clothing-item';
import { WardrobeStore } from '../wardrobe/wardrobe-store';
import { BarList } from './bar-list';
import { countItems, countOutfits, findGaps } from './count-items';

/** The wardrobe in numbers, and the occasions that still need clothes. */
@Component({
  selector: 'app-statistics-page',
  imports: [BarList, DecimalPipe, RouterLink],
  templateUrl: './statistics-page.html',
  styleUrl: './statistics-page.css',
})
export class StatisticsPage {
  protected readonly store = inject(WardrobeStore);
  readonly #items = this.store.items;

  protected readonly outfits = computed(() => countOutfits(this.#items()));
  protected readonly gaps = computed(() => findGaps(this.#items()));

  protected readonly colors = computed(() =>
    countItems(this.#items(), COLORS, (item) => [item.color]),
  );
  protected readonly categories = computed(() =>
    countItems(this.#items(), CATEGORIES, (item) => [item.category]),
  );
  protected readonly seasons = computed(() =>
    countItems(this.#items(), SEASONS, (item) => item.seasons),
  );
  protected readonly occasions = computed(() =>
    countItems(this.#items(), OCCASIONS, (item) => item.occasions),
  );

  protected namesOf(missing: readonly Category[]): string {
    return missing.map((category) => CATEGORY_NAMES[category]).join(', ');
  }
}
