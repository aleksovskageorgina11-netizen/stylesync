import { httpResource } from '@angular/common/http';
import { Component, output, signal } from '@angular/core';
import { City, parseCities } from './open-meteo';

/** Finds cities by name and tells the parent which one was chosen. */
@Component({
  selector: 'app-city-search',
  templateUrl: './city-search.html',
  styleUrl: './city-search.css',
})
export class CitySearch {
  readonly chosen = output<City>();

  readonly #query = signal('');
  protected readonly cities = httpResource(
    // undefined means: do not send a request yet.
    () =>
      this.#query()
        ? {
            url: 'https://geocoding-api.open-meteo.com/v1/search',
            params: { name: this.#query(), count: 5 },
          }
        : undefined,
    { parse: parseCities },
  );

  protected search(event: Event, text: string): void {
    event.preventDefault(); // stops the browser from reloading the page
    this.#query.set(text.trim());
  }
}
