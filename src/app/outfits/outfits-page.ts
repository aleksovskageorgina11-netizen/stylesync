import { Component, computed, inject, linkedSignal } from '@angular/core';
import { form, FormField, max, min, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { Session } from '../auth/session';
import { SaveButton } from '../favorites/save-button';
import { FieldErrors } from '../shared/field-errors';
import { Category, Occasion, OCCASIONS } from '../wardrobe/clothing-item';
import { WardrobeStore } from '../wardrobe/wardrobe-store';
import { CurrentWeather } from '../weather/open-meteo';
import { WeatherPanel } from '../weather/weather-panel';
import { WeatherStore } from '../weather/weather-store';
import { generateOutfits } from './engine/generate-outfits';
import { OutfitCard } from './outfit-card';

interface Plan {
  readonly occasion: Occasion;
  /** null while the field is empty */
  readonly temperature: number | null;
  readonly raining: boolean;
}

const START: Plan = { occasion: 'casual', temperature: 5, raining: false };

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
  imports: [RouterLink, FormField, FieldErrors, OutfitCard, SaveButton, WeatherPanel],
  templateUrl: './outfits-page.html',
  styleUrl: './outfits-page.css',
})
export class OutfitsPage {
  protected readonly store = inject(WardrobeStore);
  protected readonly session = inject(Session);
  protected readonly occasions = OCCASIONS;

  readonly #weather = inject(WeatherStore);

  // Follows the real weather, but the user can still change it to plan for another day.
  // The occasion is kept when new weather arrives.
  readonly #plan = linkedSignal<CurrentWeather | undefined, Plan>({
    source: this.#weather.current,
    computation: (weather, previous) => {
      const plan = previous?.value ?? START;
      return weather
        ? { ...plan, temperature: Math.round(weather.temperature), raining: weather.wet }
        : plan;
    },
  });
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
