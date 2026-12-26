/*
 * Scores: the two scores of a movie, which are the idea of the whole application. The critics are always the filled
 * mark, the viewers the open one: in the two numbers, on the ruler from 1 to 10 and in the spread of all scores.
 * SpreadChart: Critics grow up from the line, viewers down, so the two shapes can be compared score by score.
 */
import type { Movie, Scores as Spread } from "../types";
import { count, score } from "../utils/film";

type Rated = Pick<Movie, "averageCriticRating" | "averageUserRating">;

export const Mark = ({ of }: { of: "critics" | "viewers" }) => (
  <span className={`mark mark-${of}`} aria-hidden="true" />
);

export const Key = () => (
  <span className="key" aria-hidden="true">
    <span>
      <Mark of="critics" /> Critics
    </span>
    <span>
      <Mark of="viewers" /> Viewers
    </span>
  </span>
);

export const TwoScores = ({ movie }: { movie: Rated }) => (
  <span className="two-scores">
    <span>
      <Mark of="critics" />
      <span className="sr-only">Critics </span>
      {score(movie.averageCriticRating)}
    </span>
    <span>
      <Mark of="viewers" />
      <span className="sr-only">Viewers </span>
      {score(movie.averageUserRating)}
    </span>
  </span>
);

const place = (value: number) => `${((value - 1) / 9) * 100}%`;

export const gapOf = (movie: Rated): number =>
  Math.round((movie.averageCriticRating - movie.averageUserRating) * 10) / 10;

export const inWords = (movie: Rated): string => {
  if (!movie.averageCriticRating || !movie.averageUserRating)
    return "Only one side has scored it so far";
  const gap = gapOf(movie);
  if (Math.abs(gap) < 0.3) return "Both sides agree";
  return gap > 0 ? `Critics ${gap.toFixed(1)} higher` : `Viewers ${(-gap).toFixed(1)} higher`;
};

export const Ruler = ({ movie, ends = false }: { movie: Rated; ends?: boolean }) => {
  const { averageCriticRating: critics, averageUserRating: viewers } = movie;
  const both = critics > 0 && viewers > 0;
  return (
    <span className="ruler" aria-hidden="true">
      <span className="ruler-line">
        {both && (
          <span
            className="ruler-gap"
            style={{
              left: place(Math.min(critics, viewers)),
              right: `calc(100% - ${place(Math.max(critics, viewers))})`,
            }}
          />
        )}
        {viewers > 0 && <span className="mark mark-viewers" style={{ left: place(viewers) }} />}
        {critics > 0 && <span className="mark mark-critics" style={{ left: place(critics) }} />}
      </span>
      {ends && (
        <span className="ruler-ends">
          <span>1</span>
          <span>10</span>
        </span>
      )}
    </span>
  );
};

export const SpreadChart = ({ spread }: { spread: Spread }) => {
  const most = Math.max(1, ...spread.critics, ...spread.viewers);
  const total = (numbers: number[]) => numbers.reduce((sum, number) => sum + number, 0);
  return (
    <figure className="spread">
      <figcaption>
        <span>
          <Mark of="critics" /> {count(total(spread.critics), "critic")}, above the line
        </span>
        <span>
          <Mark of="viewers" /> {count(total(spread.viewers), "viewer")}, below it
        </span>
      </figcaption>
      <div className="spread-bars" aria-hidden="true">
        {spread.critics.map((critics, index) => (
          <div key={index} className="spread-score">
            <span className="spread-half">
              {critics > 0 && <b>{critics}</b>}
              <span className="bar bar-critics" style={{ height: `${(critics / most) * 100}%` }} />
            </span>
            <span className="spread-number">{index + 1}</span>
            <span className="spread-half spread-below">
              <span
                className="bar bar-viewers"
                style={{ height: `${(spread.viewers[index] / most) * 100}%` }}
              />
              {spread.viewers[index] > 0 && <b>{spread.viewers[index]}</b>}
            </span>
          </div>
        ))}
      </div>
      <table className="sr-only">
        <caption>How many gave each score</caption>
        <thead>
          <tr>
            <th scope="col">Score</th>
            <th scope="col">Critics</th>
            <th scope="col">Viewers</th>
          </tr>
        </thead>
        <tbody>
          {spread.critics.map((critics, index) => (
            <tr key={index}>
              <th scope="row">{index + 1}</th>
              <td>{critics}</td>
              <td>{spread.viewers[index]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};
