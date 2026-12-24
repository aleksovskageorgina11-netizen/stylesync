import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, max, min, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { Session } from '../auth/session';
import { FieldErrors } from '../shared/field-errors';
import { Category, Occasion, OCCASIONS } from '../wardrobe/clothing-item';
import { WardrobeStore } from '../wardrobe/wardrobe-store';
import { generateOutfits } from './engine/generate-outfits';
import { OutfitCard } from './outfit-card';

interface Plan {
  readonly occasion: Occasion;
  /** null while the field is empty */
  readonly temperature: number | null;
  readonly raining: boolean;
}

const CATEGORY_NAMES: Record<Category, string> = {
  top: 'a top',
  bottom: 'a bottom',
  dress: 'a dress',
  outerwear: 'a coat or jacket',
  shoes: 'shoes',
  accessory: 'an accessory',
};

@Component({
  selector: 'app-outfits-page',
  imports: [RouterLink, FormField, FieldErrors, OutfitCard],
  templateUrl: './outfits-page.html',
  styleUrl: './outfits-page.css',
})
export class OutfitsPage {
  protected readonly store = inject(WardrobeStore);
  protected readonly session = inject(Session);
  protected readonly occasions = OCCASIONS;

  readonly #plan = signal<Plan>({ occasion: 'casual', temperature: 5, raining: false });
  protected readonly form = form(this.#plan, (p) => {
    required(p.temperature, { message: 'Enter the temperature.' });
    min(p.temperature, -30, { message: 'Enter at least -30 °C.' });
    max(p.temperature, 45, { message: 'Enter at most 45 °C.' });
  });

  /** Worked out again whenever the plan or the wardrobe changes. null while the plan is not valid. */
  protected readonly result = computed(() => {
    const { occasion, temperature, raining } = this.#plan();
    if (temperature === null || !this.form().valid()) return null;
    return generateOutfits({
      wardrobe: this.store.items(),
      weather: { temperature, raining },
      occasion,
      date: new Date(),
      count: 3,
    });
  });

  protected readonly missing = computed(() =>
    (this.result()?.missing ?? []).map((category) => CATEGORY_NAMES[category]).join(', '),
  );
}
