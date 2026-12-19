import type { WatchlistEntry, WatchlistEntryDto } from "../model/types";

export const mapWatchlistDtoToEntry = (
  dto: WatchlistEntryDto,
): WatchlistEntry => {
  return {
    show: {
      id: dto.id,
      name: dto.name,
      image: dto.image,
      genres: dto.genres,
      rating: dto.rating,
      premiered: dto.premiered,
    },
    status: dto.status,
    watchedAt: dto.watchedAt,
  };
};

export const mapWatchlistEntryToDto = (
  entry: WatchlistEntry,
): WatchlistEntryDto => {
  return {
    id: entry.show.id,
    name: entry.show.name,
    image: entry.show.image,
    genres: entry.show.genres,
    rating: entry.show.rating,
    premiered: entry.show.premiered,
    status: entry.status,
    watchedAt: entry.watchedAt,
  };
};
