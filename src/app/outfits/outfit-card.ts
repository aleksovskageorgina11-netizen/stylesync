import { Component, input } from '@angular/core';
import { Outfit } from './engine/score-outfit';
import { OutfitItems } from './outfit-items';

/** One suggested outfit: its photos, its points and the reasons for them. */
@Component({
  selector: 'app-outfit-card',
  imports: [OutfitItems],
  templateUrl: './outfit-card.html',
  styleUrl: './outfit-card.css',
})
export class OutfitCard {
  readonly outfit = input.required<Outfit>();
  readonly title = input.required<string>();
  /** Shows the first piece much larger, like a photo in a magazine. */
  readonly featured = input(false);
}
