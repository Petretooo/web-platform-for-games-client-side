import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROUTES } from "../constants/routes";

// Accepts either `element` (rendered as-is) or `render` (called for extra
// props), so routes that need extra props - e.g. MultiplayerRoomPage's
// per-game config - can use the render form. Unauthenticated visitors are
// redirected to sign-in, remembering where they were headed. The user
// comes from the reactive auth state, so signing in re-renders the guard
// without a page reload (FE-03). Admin routes additionally require the
// ROLE_ADMIN authority (SEC-12) - a UI convenience only; the backend
// remains authoritative.
const AuthRoute = ({ element, render: renderProp, admin = false }) => {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) {
    return <Navigate to={ROUTES.SIGNIN} replace state={{ from: location }} />;
  }
  const isAdmin = Boolean(
    user.authorities?.some((authority) => authority.authority === "ROLE_ADMIN"),
  );
  if (admin && !isAdmin) {
    return <Navigate to={ROUTES.ROOT} replace />;
  }
  return renderProp ? renderProp() : element;
};

export default AuthRoute;
