/* NotFoundView: an address that leads nowhere. */
import { Link } from "react-router";
import Message from "../components/Message";
import { usePage } from "../hooks/usePage";

const NotFoundView = () => {
  usePage("Page not found");
  return (
    <div className="wrap page">
      <Message title="There is no page here" heading="h1">
        <p>The address may be old or mistyped.</p>
        <div className="actions">
          <Link to="/movies" className="button">
            Browse the movies
          </Link>
          <Link to="/" className="button button-quiet">
            Go to the first page
          </Link>
        </div>
      </Message>
    </div>
  );
};

export default NotFoundView;
