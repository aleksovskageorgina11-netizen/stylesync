import { httpResource } from '@angular/common/http';
import { computed, Service, signal } from '@angular/core';
import { City, parseCity, parseCurrentWeather } from './open-meteo';

const STORAGE_KEY = 'stylesync-city';
const SKOPJE: City = {
  name: 'Skopje',
  country: 'North Macedonia',
  latitude: 41.9965,
  longitude: 21.4314,
};

/** The chosen city and its weather right now, shared by all pages. */
@Service()
export class WeatherStore {
  readonly #city = signal(loadCity());
  readonly city = this.#city.asReadonly();

  // Loads again by itself whenever the city changes.
  readonly #weather = httpResource(
    () => ({
      url: 'https://api.open-meteo.com/v1/forecast',
      params: {
        latitude: this.#city().latitude,
        longitude: this.#city().longitude,
        current: 'temperature_2m,weather_code',
      },
    }),
    { parse: parseCurrentWeather },
  );

  /** undefined while loading, or when loading failed */
  readonly current = computed(() => (this.#weather.hasValue() ? this.#weather.value() : undefined));
  readonly failed = computed(() => this.#weather.error() !== undefined);

  chooseCity(city: City): void {
    this.#city.set(city);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(city));
    } catch {
      // The browser may block storage. The city then lasts until the page is closed.
    }
  }

  reload(): void {
    this.#weather.reload();
  }
}

/** The city from last time, or Skopje when there is none or the saved text is damaged. */
function loadCity(): City {
  try {
    return parseCity(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'));
  } catch {
    return SKOPJE;
  }
}
