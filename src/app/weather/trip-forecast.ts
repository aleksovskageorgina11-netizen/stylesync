import { httpResource } from '@angular/common/http';
import { City, parseForecast } from './open-meteo';

export interface Trip {
  readonly city: City;
  /** The first and the last day, such as 2026-12-27 */
  readonly from: string;
  readonly to: string;
}

/** The daily forecast for a trip. Loads again when the trip changes, and waits while it is undefined. */
export function tripForecast(trip: () => Trip | undefined) {
  return httpResource(
    () => {
      const current = trip();
      if (!current) return undefined;
      return {
        url: 'https://api.open-meteo.com/v1/forecast',
        params: {
          latitude: current.city.latitude,
          longitude: current.city.longitude,
          daily: 'weather_code,temperature_2m_max,temperature_2m_min',
          timezone: 'auto', // days start at midnight in that city
          start_date: current.from,
          end_date: current.to,
        },
      };
    },
    { parse: parseForecast },
  );
}
