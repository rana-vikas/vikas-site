export function formatMonthYear(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(date);
}

// "14 Mar 2026". Content dates are stored as UTC midnight, so format in UTC
// to avoid showing the previous day in timezones west of Greenwich.
export function formatDayMonthYear(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
