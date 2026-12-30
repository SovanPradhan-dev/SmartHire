import { Navigate, useLocation } from "react-router-dom";
import { hasValidSession } from "../services/session";

const ProtectedRoute = ({ children }) => {
  const location = useLocation();

  /*
   * A token string alone is not a session: it may be expired or malformed.
   * hasValidSession() decodes the JWT and checks its exp claim.
   */
  if (!hasValidSession()) {
    return (
      <Navigate
        to="/signin"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
};

export default ProtectedRoute;
