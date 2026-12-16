import type { Episode } from './types';

export interface EpisodeSeason {
  season: number;
  episodes: Episode[];
}

/** Groups episodes by season; seasons are sorted in ascending order, episode order is preserved. */
export function groupEpisodesBySeason(episodes: readonly Episode[]): EpisodeSeason[] {
  const bySeason = new Map<number, Episode[]>();

  for (const episode of episodes) {
    const list = bySeason.get(episode.season);

    if (list) {
      list.push(episode);
    } else {
      bySeason.set(episode.season, [episode]);
    }
  }

  return [...bySeason.entries()]
    .sort(([a], [b]) => a - b)
    .map(([season, items]) => ({ season, episodes: items }));
}
