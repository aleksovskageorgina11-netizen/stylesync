import { Component, inject } from '@angular/core';
import { WardrobeStore } from './wardrobe-store';

/** Explains why there is no item to show: still loading, a failed load, or a wrong address. */
@Component({
  selector: 'app-item-missing',
  templateUrl: './item-missing.html',
})
export class ItemMissing {
  protected readonly store = inject(WardrobeStore);
}
