import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClothingItem } from './clothing-item';
import { ColorSwatch } from './color-swatch';
import { ItemPhoto } from './item-photo';

@Component({
  selector: 'app-item-card',
  imports: [RouterLink, ColorSwatch, ItemPhoto],
  templateUrl: './item-card.html',
  styleUrl: './item-card.css',
})
export class ItemCard {
  readonly item = input.required<ClothingItem>();
}
