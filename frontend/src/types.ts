/* types.ts: what the API answers, as the pages use it. */
export interface Person {
  id: number;
  firstName: string;
  lastName: string;
  birthDate?: string | null;
  birthPlace?: string | null;
  bio?: string | null;
  photoUrl?: string | null;
}

export interface CastMember {
  personId: number;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  characterName: string;
  castOrder: number;
}

export interface Movie {
  id: number;
  title: string;
  originalTitle: string | null;
  description: string | null;
  releaseDate: string | null;
  duration: number | null;
  posterUrl: string | null;
  stillUrl: string | null;
  trailerUrl: string | null;
  sourceUrl: string | null;
  country: string | null;
  language: string | null;
  averageUserRating: number;
  averageCriticRating: number;
  genres: string[];
  cast: CastMember[];
  directors: Person[];
  reviewCount: number;
}

export interface Review {
  id: number;
  userId: number;
  userFirstName: string;
  userLastName: string;
  movieId: number;
  movieTitle: string;
  moviePosterUrl: string | null;
  rating: number;
  title: string | null;
  content: string | null;
  createdAt: string;
  isCriticReview: boolean;
  likesCount: number;
  likedByCurrentUser: boolean;
}

export interface Page<Item> {
  content: Item[];
  totalPages: number;
  totalElements: number;
  number: number;
}

export interface Filters {
  total: number;
  genres: Record<string, number>;
  decades: Record<string, number>;
  lengths: Record<string, number>;
}

export interface Scores {
  critics: number[];
  viewers: number[];
}
