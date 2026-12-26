/* film.ts: how the pages write the facts of a movie.
   releasedIn: The day of an old premiere is not always known, so only the month and the year are shown. */
import type { Movie } from "../types";

export const yearOf = (movie: Pick<Movie, "releaseDate">): string =>
  movie.releaseDate?.slice(0, 4) ?? "";

export const fullName = (person: { firstName: string; lastName: string }): string =>
  `${person.firstName} ${person.lastName}`.trim();

export const directorsOf = (movie: Movie): string => movie.directors.map(fullName).join(", ");

export const releasedIn = (date: string): string =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

export const dayOf = (date: string): string =>
  new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export const hours = (minutes: number): string => {
  const whole = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (whole === 0) return `${rest} min`;
  return rest === 0 ? `${whole} h` : `${whole} h ${rest} min`;
};

export const score = (value: number): string => (value > 0 ? value.toFixed(1) : "none");

export const count = (number: number, one: string, many = `${one}s`): string =>
  `${number} ${number === 1 ? one : many}`;

export const LENGTHS: Record<string, string> = {
  SHORT: "Under an hour",
  MEDIUM: "1 h to 1 h 40 min",
  LONG: "1 h 40 min or more",
};
