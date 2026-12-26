import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Session } from '../auth/session';
import { Category } from '../wardrobe/clothing-item';

export const CATEGORY_NAMES: Record<Category, string> = {
  top: 'a top',
  bottom: 'a bottom',
  dress: 'a dress',
  outerwear: 'a coat or jacket',
  shoes: 'shoes',
  accessory: 'an accessory',
};

/** Explains which clothes the wardrobe needs before an outfit is possible. */
@Component({
  selector: 'app-missing-pieces',
  imports: [RouterLink],
  templateUrl: './missing-pieces.html',
})
export class MissingPieces {
  protected readonly session = inject(Session);
  readonly missing = input.required<readonly Category[]>();
  protected readonly names = computed(() =>
    this.missing()
      .map((category) => CATEGORY_NAMES[category])
      .join(', '),
  );
}
