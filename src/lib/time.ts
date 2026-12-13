export function bangkokDay(now: Date) {
  return new Date(+now + 7 * 3600000).toISOString().slice(0, 10);
}
