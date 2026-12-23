import { Component, input } from '@angular/core';
import { ClothingItem } from './clothing-item';

/** The item's photo, or a plain box with its category when there is none. */
@Component({
  selector: 'app-item-photo',
  templateUrl: './item-photo.html',
  styleUrl: './item-photo.css',
})
export class ItemPhoto {
  readonly item = input.required<ClothingItem>();
}
