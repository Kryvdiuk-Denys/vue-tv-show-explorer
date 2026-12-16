export interface Episode {
  id: number;
  name: string;
  season: number;
  number: number | null;
  code: string;
  /** YYYY-MM-DD or null */
  airDate: string | null;
  runtime: number | null;
  rating: number | null;
  image: string | null;
  summary: string;
}
