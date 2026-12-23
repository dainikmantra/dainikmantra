/** Adds minutes to a 24-hour clock time, carrying into the hour and wrapping past midnight. */
export function addMinutesToClock(
  hour: number,
  minute: number,
  deltaMinutes: number
): { hour: number; minute: number } {
  const total = (((hour * 60 + minute + deltaMinutes) % 1440) + 1440) % 1440;
  return { hour: Math.floor(total / 60), minute: total % 60 };
}
