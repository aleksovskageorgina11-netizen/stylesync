import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesStore } from '../favorites/favorites-store';
import { generateOutfits } from '../outfits/engine/generate-outfits';
import { MissingPieces } from '../outfits/missing-pieces';
import { OutfitCard } from '../outfits/outfit-card';
import { WardrobeStore } from '../wardrobe/wardrobe-store';
import { WeatherPanel } from '../weather/weather-panel';
import { WeatherStore } from '../weather/weather-store';
import { greeting } from './greeting';

/** The start page: the weather, what to wear today, and a short overview. */
@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink, MissingPieces, OutfitCard, WeatherPanel],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  protected readonly wardrobe = inject(WardrobeStore);
  protected readonly favorites = inject(FavoritesStore);
  protected readonly weather = inject(WeatherStore);

  protected readonly now = new Date();
  protected readonly greeting = greeting(this.now);

  /** undefined until the weather is known: a guess could suggest the wrong clothes. */
  protected readonly today = computed(() => {
    const weather = this.weather.current();
    if (!weather) return undefined;
    return generateOutfits({
      wardrobe: this.wardrobe.items(),
      // Whole degrees, like on the Outfits page, so both pages suggest the same.
      weather: { temperature: Math.round(weather.temperature), raining: weather.wet },
      occasion: 'casual',
      date: new Date(),
      count: 2,
    });
  });
}
