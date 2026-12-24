import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ItemPhoto } from '../wardrobe/item-photo';
import { Outfit } from './engine/score-outfit';

/** One suggested outfit: its photos, its points and the reasons for them. */
@Component({
  selector: 'app-outfit-card',
  imports: [RouterLink, ItemPhoto],
  templateUrl: './outfit-card.html',
  styleUrl: './outfit-card.css',
})
export class OutfitCard {
  readonly outfit = input.required<Outfit>();
  readonly title = input.required<string>();
}
