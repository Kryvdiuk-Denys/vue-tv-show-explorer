export interface Rating {
  showId: number;
  score: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface RatingInput {
  showId: number;
  score: number;
  comment: string;
}
