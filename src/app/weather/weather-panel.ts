import { Component, inject, signal } from '@angular/core';
import { CitySearch } from './city-search';
import { City } from './open-meteo';
import { WeatherIcon } from './weather-icon';
import { WeatherStore } from './weather-store';

/** Shows the weather in the chosen city, and lets the user choose another one. */
@Component({
  selector: 'app-weather-panel',
  imports: [CitySearch, WeatherIcon],
  templateUrl: './weather-panel.html',
  styleUrl: './weather-panel.css',
})
export class WeatherPanel {
  protected readonly store = inject(WeatherStore);
  protected readonly searching = signal(false);

  protected choose(city: City): void {
    this.store.chooseCity(city);
    this.searching.set(false);
  }
}
