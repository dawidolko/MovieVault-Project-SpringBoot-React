/* PersonView: a director or an actor with every movie of theirs in the catalogue. */
import { Link, useParams } from "react-router";
import FilmCard, { FilmCardsLoading } from "../components/FilmCard";
import Message, { Failed } from "../components/Message";
import { Key } from "../components/Scores";
import { useLoad } from "../hooks/useLoad";
import { usePage } from "../hooks/usePage";
import type { Movie, Person } from "../types";
import { count, fullName } from "../utils/film";

type Answer = {
  person: Person;
  actedIn: Movie[];
  directed: Movie[];
  characters: Record<string, string>;
};

const PersonView = () => {
  const { id } = useParams();
  const { data, failure, reload } = useLoad<Answer>(`/persons/${id}`);
  const name = data ? fullName(data.person) : null;
  usePage(
    name ?? (failure === "missing" ? "Person not found" : null),
    name ? `Movies with ${name} in MovieVault, with the scores of critics and viewers.` : undefined,
  );

  if (failure === "missing") {
    return (
      <div className="wrap page">
        <Message title="Nobody lives at this address" heading="h1">
          <p>Look the name up in the search of the catalogue.</p>
          <Link to="/movies" className="button">
            Browse the movies
          </Link>
        </Message>
      </div>
    );
  }
  if (failure)
    return (
      <div className="wrap page">
        <Failed what="The person" retry={reload} />
      </div>
    );
  if (!data)
    return (
      <div className="wrap page">
        <FilmCardsLoading number={6} />
      </div>
    );

  const { person, directed, characters } = data;
  const actedIn = data.actedIn.filter(
    (movie, index, all) => all.findIndex((other) => other.id === movie.id) === index,
  );
  const facts = [person.birthDate && `Born ${person.birthDate.slice(0, 4)}`, person.birthPlace]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="wrap page">
      <div className="page-head person-head">
        {person.photoUrl && <img src={person.photoUrl} alt="" />}
        <div>
          <h1>{name}</h1>
          <p>
            {[
              directed.length > 0 && `${count(directed.length, "movie")} as director`,
              actedIn.length > 0 && `${count(actedIn.length, "movie")} as actor`,
            ]
              .filter(Boolean)
              .join(", ")}
          </p>
          {facts && <p>{facts}</p>}
          {person.bio && <p>{person.bio}</p>}
        </div>
        <Key />
      </div>
      {directed.length > 0 && (
        <section className="section">
          <h2>Directed</h2>
          <ul className="film-grid">
            {directed.map((movie) => (
              <FilmCard key={movie.id} movie={movie} heading="h3" />
            ))}
          </ul>
        </section>
      )}
      {actedIn.length > 0 && (
        <section className="section">
          <h2>Played in</h2>
          <ul className="parts">
            {actedIn.map((movie) => (
              <li key={movie.id}>
                <Link to={`/movies/${movie.id}`}>{movie.title}</Link>
                <span>{movie.releaseDate?.slice(0, 4)}</span>
                <span>{characters[movie.id]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default PersonView;
