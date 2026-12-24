import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Session } from '../auth/session';
import { FilterBar, FilterChange } from './filter-bar';
import { filterItems, ItemFilters, sortItems } from './filter-items';
import { ItemCard } from './item-card';
import { WardrobeStore } from './wardrobe-store';

@Component({
  selector: 'app-wardrobe-page',
  imports: [RouterLink, FilterBar, ItemCard],
  templateUrl: './wardrobe-page.html',
  styleUrl: './wardrobe-page.css',
})
export class WardrobePage {
  protected readonly store = inject(WardrobeStore);
  protected readonly session = inject(Session);
  readonly #router = inject(Router);

  // The filters live in the address (/wardrobe?color=navy), so a filtered list
  // survives a refresh and can be shared. The router fills in these inputs.
  readonly category = input<string>();
  readonly color = input<string>();
  readonly season = input<string>();
  readonly occasion = input<string>();
  readonly sort = input<string>();

  protected readonly filters = computed<ItemFilters>(() => ({
    category: this.category(),
    color: this.color(),
    season: this.season(),
    occasion: this.occasion(),
  }));

  protected readonly visible = computed(() =>
    sortItems(filterItems(this.store.items(), this.filters()), this.sort()),
  );

  protected applyFilter({ name, value }: FilterChange): void {
    void this.#router.navigate(['/wardrobe'], {
      // null removes the parameter from the address; merge keeps the other filters.
      queryParams: { [name]: value || null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
