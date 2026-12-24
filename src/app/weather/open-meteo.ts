/** The parts of the Open-Meteo answers that the app uses, checked and in the app's own shape. */

export interface City {
  readonly name: string;
  readonly country: string;
  readonly latitude: number;
  readonly longitude: number;
}

export interface CurrentWeather {
  /** In °C */
  readonly temperature: number;
  readonly description: string;
  /** Rain, snow or a thunderstorm */
  readonly wet: boolean;
}

function asObject(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null) throw new Error('Expected an object');
  return value as Record<string, unknown>;
}

export function parseCity(value: unknown): City {
  const { name, country, latitude, longitude } = asObject(value);
  if (typeof name !== 'string' || typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new Error('A city needs a name and a position');
  }
  return { name, country: typeof country === 'string' ? country : '', latitude, longitude };
}

/** Open-Meteo leaves out "results" when it finds nothing. */
export function parseCities(value: unknown): City[] {
  const { results } = asObject(value);
  return Array.isArray(results) ? results.map(parseCity) : [];
}

export function parseCurrentWeather(value: unknown): CurrentWeather {
  const { temperature_2m: temperature, weather_code: code } = asObject(asObject(value)['current']);
  if (typeof temperature !== 'number' || typeof code !== 'number') {
    throw new Error('The weather needs a temperature and a weather code');
  }
  return { temperature, description: describe(code), wet: code >= 51 };
}

/** The weather codes are listed at https://open-meteo.com/en/docs. From 51 on, something falls. */
function describe(code: number): string {
  if (code === 0) return 'clear sky';
  if (code <= 3) return 'cloudy';
  if (code <= 48) return 'fog';
  if (code <= 57) return 'drizzle';
  if (code <= 67) return 'rain';
  if (code <= 77) return 'snow';
  if (code <= 82) return 'rain showers';
  if (code <= 86) return 'snow showers';
  return 'thunderstorm';
}
