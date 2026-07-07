function toFinnhubDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function lastNDaysRange(days: number): { from: string; to: string } {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - days);
  return { from: toFinnhubDate(from), to: toFinnhubDate(to) };
}
