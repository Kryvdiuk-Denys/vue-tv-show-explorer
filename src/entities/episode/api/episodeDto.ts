interface ImageDto {
  medium?: string | null;
  original?: string | null;
}

export interface EpisodeDto {
  id: number;
  name: string;
  season: number;
  number: number | null;
  airdate: string | null;
  runtime: number | null;
  rating: { average: number | null } | null;
  image: ImageDto | null;
  summary: string | null;
}
