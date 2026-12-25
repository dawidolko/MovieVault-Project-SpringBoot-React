/* Message: what a page shows instead of its content: nothing found, nothing here yet, or the API did not answer. */
import { ReactNode } from "react";

const Message = ({
  title,
  children,
  heading: Heading = "h2",
}: {
  title: string;
  children: ReactNode;
  heading?: "h1" | "h2";
}) => (
  <div className="message">
    <Heading>{title}</Heading>
    {children}
  </div>
);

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
