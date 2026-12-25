import "./Poster.css";

/*
 * The poster of a movie, or a plain cover with its title when there is no picture. The public demo has no pictures at
 * all, because posters belong to the studios. The colour follows from the title, so a movie looks the same everywhere.
 */
const COLOURS = ["#1f3a4d", "#5a2a27", "#2f4a34", "#4b3a1f", "#3b3550", "#26454a", "#5b3340", "#33383f"];

const colourOf = (title: string): string => {
  const sum = [...title].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return COLOURS[sum % COLOURS.length];
};

type Props = {
  title: string;
  posterUrl?: string | null;
  year?: string | number;
  className?: string;
};

const Poster = ({ title, posterUrl, year, className = "" }: Props) => {
  if (posterUrl) {
    return <div className={`poster ${className}`} style={{ backgroundImage: `url(${posterUrl})` }} />;
  }

  return (
    <div className={`poster poster-drawn ${className}`} style={{ backgroundColor: colourOf(title) }} aria-hidden="true">
      <span className="poster-title">{title}</span>
      {year && <span className="poster-year">{year}</span>}
    </div>
  );
};

export default Poster;
