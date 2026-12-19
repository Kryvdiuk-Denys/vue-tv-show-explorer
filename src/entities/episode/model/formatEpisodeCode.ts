export function formatEpisodeCode(episodeNumber: number | null): string {
  return episodeNumber === null ? 'Спецвипуск' : `Серія ${episodeNumber}`;
}
