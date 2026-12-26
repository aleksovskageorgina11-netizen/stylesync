import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, max, min, required, validate } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { packTrip } from '../outfits/engine/pack-trip';
import { MissingPieces } from '../outfits/missing-pieces';
import { OutfitItems } from '../outfits/outfit-items';
import { FieldErrors } from '../shared/field-errors';
import { Occasion, OCCASIONS } from '../wardrobe/clothing-item';
import { WardrobeStore } from '../wardrobe/wardrobe-store';
import { CitySearch } from '../weather/city-search';
import { City } from '../weather/open-meteo';
import { Trip, tripForecast } from '../weather/trip-forecast';
import { WeatherIcon } from '../weather/weather-icon';
import { addDays, isoDate } from './dates';

const MOST_DAYS = 7;
/** Open-Meteo knows 16 days, today included. A trip of 7 days must start at most 9 days from now. */
const LATEST_START = 9;

interface TripForm {
  readonly firstDay: string;
  /** null while the field is empty */
  readonly days: number | null;
  readonly occasion: Occasion;
}

/** Plans an outfit for each day of a trip, and lists everything to pack. */
@Component({
  selector: 'app-packing-page',
  imports: [
    CitySearch,
    DatePipe,
    DecimalPipe,
    FieldErrors,
    FormField,
    MissingPieces,
    OutfitItems,
    RouterLink,
    WeatherIcon,
  ],
  templateUrl: './packing-page.html',
  styleUrl: './packing-page.css',
})
export class PackingPage {
  protected readonly store = inject(WardrobeStore);
  protected readonly occasions = OCCASIONS;
  protected readonly city = signal<City | undefined>(undefined);

  readonly #today = new Date();
  protected readonly earliest = isoDate(this.#today);
  protected readonly latest = isoDate(addDays(this.#today, LATEST_START));

  readonly #trip = signal<TripForm>({
    firstDay: isoDate(addDays(this.#today, 1)),
    days: 3,
    occasion: 'casual',
  });
  protected readonly form = form(this.#trip, (p) => {
    required(p.firstDay, { message: 'Choose the first day.' });
    validate(p.firstDay, ({ value }) =>
      // Dates written as year-month-day can be compared like words.
      value() !== '' && (value() < this.earliest || value() > this.latest)
        ? { kind: 'range', message: `The trip must start in the next ${LATEST_START} days.` }
        : undefined,
    );
    required(p.days, { message: 'Enter the number of days.' });
    min(p.days, 1, { message: 'Enter at least 1 day.' });
    max(p.days, MOST_DAYS, { message: `Enter at most ${MOST_DAYS} days.` });
  });

  protected readonly forecast = tripForecast((): Trip | undefined => {
    const city = this.city();
    const { firstDay, days } = this.#trip();
    if (!city || days === null || !this.form().valid()) return undefined;
    // T00:00 means midnight here. Without it, JavaScript would read midnight in London.
    const lastDay = addDays(new Date(`${firstDay}T00:00`), days - 1);
    return { city, from: firstDay, to: isoDate(lastDay) };
  });

  protected readonly plan = computed(() => {
    if (!this.forecast.hasValue()) return undefined;
    const forecast = this.forecast.value();
    const { days, items } = packTrip(
      this.store.items(),
      // The middle of the day's lowest and highest temperature, in whole degrees.
      forecast.map(({ low, high, wet }) => ({
        temperature: Math.round((low + high) / 2),
        raining: wet,
      })),
      this.form.occasion().value(),
    );
    return { items, days: days.map((day, i) => ({ ...day, weather: forecast[i] })) };
  });
}
