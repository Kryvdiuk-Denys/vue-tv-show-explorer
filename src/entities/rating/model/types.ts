/** User rating for a TV show. One per show */
export interface Rating {
  showId: number;
  /** Rating from 1 to 10. */
  score: number;
  /** User note (can be empty). */
  comment: string;
  /** Dates in ISO 8601 format. */
  createdAt: string;
  updatedAt: string;
}

export interface RatingInput {
  showId: number;
  score: number;
  comment: string;
}
