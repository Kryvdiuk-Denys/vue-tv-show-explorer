import type { WatchlistEntry, WatchlistEntryDto } from "../model/types";

export const mapWatchlistDtoToEntry = (
  dto: WatchlistEntryDto,
): WatchlistEntry => {
  return {
    show: {
      id: dto.id,
      name: dto.name,
      image: dto.image,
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
    status: entry.status,
    watchedAt: entry.watchedAt,
  };
};
