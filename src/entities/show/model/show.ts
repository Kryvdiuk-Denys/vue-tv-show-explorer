export interface Show {
  id: number;
  name: string;
  summary: string | null;
  genres: string[];
  rating: number | null;
  image: string | null;
  premiered: string | null;
  status: string | null;
}
