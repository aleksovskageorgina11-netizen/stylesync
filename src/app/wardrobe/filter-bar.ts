import { Component, input, output } from '@angular/core';
import { CATEGORIES, COLORS, OCCASIONS, SEASONS } from './clothing-item';
import { ItemFilters } from './filter-items';

export interface FilterChange {
  readonly name: keyof ItemFilters | 'sort';
  readonly value: string;
}

@Component({
  selector: 'app-filter-bar',
  templateUrl: './filter-bar.html',
  styleUrl: './filter-bar.css',
})
export class FilterBar {
  readonly filters = input.required<ItemFilters>();
  readonly sort = input<string>();
  readonly changed = output<FilterChange>();

  protected readonly selects = [
    { name: 'category', label: 'Category', options: CATEGORIES },
    { name: 'color', label: 'Color', options: COLORS },
    { name: 'season', label: 'Season', options: SEASONS },
    { name: 'occasion', label: 'Occasion', options: OCCASIONS },
  ] as const;

  protected readonly orders = [
    { value: '', label: 'Newest first' },
    { value: 'name', label: 'Name' },
    { value: 'category', label: 'Category' },
    { value: 'color', label: 'Color' },
  ];
}
