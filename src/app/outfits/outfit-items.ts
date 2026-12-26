import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClothingItem } from '../wardrobe/clothing-item';
import { ItemPhoto } from '../wardrobe/item-photo';

/** The photos of an outfit's pieces, each with a link to its page. */
@Component({
  selector: 'app-outfit-items',
  imports: [RouterLink, ItemPhoto],
  templateUrl: './outfit-items.html',
  styleUrl: './outfit-items.css',
})
export class OutfitItems {
  readonly items = input.required<readonly ClothingItem[]>();
  /** Shows the first piece much larger than the others. */
  readonly featured = input(false);
}
