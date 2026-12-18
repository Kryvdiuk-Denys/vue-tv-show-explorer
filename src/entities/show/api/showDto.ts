export interface ShowDto {
  id: number;
  name: string;
  summary?: string | null;
  genres?: string[];
  rating?: {
    average?: number | null;
  } | null;
  image?: {
    medium?: string | null;
    original?: string | null;
  } | null;
  premiered?: string | null;
  status?: string | null;
}

export interface SearchShowDto {
  show: ShowDto;
}
