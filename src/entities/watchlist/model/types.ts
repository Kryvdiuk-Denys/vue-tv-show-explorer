export const WATCHLIST_STATUSES = [
  "want-to-watch",
  "watching",
  "watched",
] as const;

export type WatchlistStatus = (typeof WATCHLIST_STATUSES)[number];

export const WATCHLIST_STATUS_LABELS: Record<WatchlistStatus, string> = {
  "want-to-watch": "Хочу подивитися",
  watching: "Дивлюся",
  watched: "Переглянув",
};

export interface WatchlistShow {
  id: number;
  name: string;
  image: string | null;
  genres: string[];
  rating: number | null;
  premiered: string | null;
}

export interface WatchlistEntry {
  show: WatchlistShow;
  status: WatchlistStatus;
  watchedAt: string | null;
}

export interface WatchlistEntryDto {
  id: number;
  name: string;
  image: string | null;
  genres: string[];
  rating: number | null;
  premiered: string | null;
  status: WatchlistStatus;
  watchedAt: string | null;
}

export interface WatchlistEntryInput {
  status: WatchlistStatus;
  watchedAt: string | null;
}
