/** Writes a date the way date fields and Open-Meteo do, such as 2026-12-27. */
export function isoDate(date: Date): string {
  const twoDigits = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

export function addDays(date: Date, days: number): Date {
  // JavaScript moves to the next month by itself: 32 December becomes 1 January.
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}
