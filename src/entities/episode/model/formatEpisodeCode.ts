function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatEpisodeCode(season: number, number: number | null): string {
  return number === null ? `S${pad(season)} special` : `S${pad(season)}E${pad(number)}`;
}
