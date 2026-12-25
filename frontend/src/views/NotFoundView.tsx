import { useNavigate } from "react-router";

const NotFoundView = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <main className="page page-center d-flex justify-content-center align-items-center min-vh-100">
      <div className="container-tight py-4">
        <div className="empty">
          <h1 className="empty-title">Page not found</h1>
          <p className="empty-subtitle text-secondary">
            Sorry, the page you are looking for does not exist.
          </p>
          <div className="empty-action">
            <button className="btn btn-primary btn-4" onClick={handleGoBack}>
              <i className="ti ti-arrow-left fs-3 me-2"></i>
              Go back
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

export default NotFoundView;
