import { parseCities, parseCurrentWeather } from './open-meteo';

const answer = (temperature: number, code: number) => ({
  current: { time: '2026-12-24T20:00', temperature_2m: temperature, weather_code: code },
});

describe('parseCurrentWeather', () => {
  it('reads the temperature and describes the weather code', () => {
    expect(parseCurrentWeather(answer(3.4, 61))).toEqual({
      temperature: 3.4,
      description: 'rain',
      wet: true,
    });
  });

  it('counts snow as wet, but not fog', () => {
    expect(parseCurrentWeather(answer(-2, 73))).toMatchObject({ description: 'snow', wet: true });
    expect(parseCurrentWeather(answer(1, 48))).toMatchObject({ description: 'fog', wet: false });
    expect(parseCurrentWeather(answer(1, 51))).toMatchObject({ description: 'drizzle', wet: true });
  });

  it('refuses an answer without a temperature', () => {
    expect(() => parseCurrentWeather({ current: {} })).toThrow('needs a temperature');
    expect(() => parseCurrentWeather('oops')).toThrow('Expected an object');
  });
});

describe('parseCities', () => {
  it('keeps only what the app needs', () => {
    const results = [
      { id: 1, name: 'Ohrid', country: 'North Macedonia', latitude: 41.1, longitude: 20.8 },
    ];
    expect(parseCities({ results })).toEqual([
      { name: 'Ohrid', country: 'North Macedonia', latitude: 41.1, longitude: 20.8 },
    ]);
  });

  it('returns an empty list when nothing was found', () => {
    expect(parseCities({ generationtime_ms: 0.5 })).toEqual([]);
  });
});
