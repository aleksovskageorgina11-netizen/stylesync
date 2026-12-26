import { Component, computed, input } from '@angular/core';

/** A small drawing of the weather. The words next to it say the same, so it is hidden for screen readers. */
@Component({
  selector: 'app-weather-icon',
  templateUrl: './weather-icon.html',
  styleUrl: './weather-icon.css',
})
export class WeatherIcon {
  /** The description from the weather, such as "rain showers" */
  readonly description = input.required<string>();

  protected readonly isClear = computed(() => this.description() === 'clear sky');
  protected readonly isSnow = computed(() => this.description().includes('snow'));
  protected readonly isRain = computed(
    () => !this.isSnow() && /rain|drizzle|shower|thunder/.test(this.description()),
  );
}
