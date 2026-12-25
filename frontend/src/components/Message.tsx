/*
 * Message: what a page shows instead of its content: nothing found, nothing here yet, or the API did not answer. When it
 * is the whole page (heading "h1"), the demo sets a still from its collection beside the words.
 */
import { ReactNode } from "react";
import { DEMO } from "../demo";

const Message = ({
  title,
  children,
  heading: Heading = "h2",
}: {
  title: string;
  children: ReactNode;
  heading?: "h1" | "h2";
}) => {
  const words = (
    <div className="message">
      <Heading>{title}</Heading>
      {children}
    </div>
  );
  if (!DEMO || Heading !== "h1") return words;
  return (
    <div className="message-page">
      {words}
      <figure>
        <img
          className="still"
          src="/films/sherlock-jr/still.webp"
          srcSet="/films/sherlock-jr/still-small.webp 800w, /films/sherlock-jr/still.webp 1280w"
          sizes="(max-width: 860px) 100vw, 640px"
          alt="A full cinema watches Buster Keaton on the screen"
        />
        <figcaption>From Sherlock Jr., 1924</figcaption>
      </figure>
    </div>
  );
};

export const Failed = ({ what, retry }: { what: string; retry: () => void }) => (
  <div role="alert">
    <Message title={`${what} did not load`}>
      <p>The server did not answer. It may be starting again, which takes about half a minute.</p>
      <button type="button" className="button" onClick={retry}>
        Try again
      </button>
    </Message>
  </div>
);

export default Message;
