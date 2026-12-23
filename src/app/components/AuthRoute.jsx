import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROUTES } from "../constants/routes";

// Accepts either `element` (rendered as-is) or `render` (called for extra
// props), so routes that need extra props - e.g. MultiplayerRoomPage's
// per-game config - can use the render form. Unauthenticated visitors are
// redirected to sign-in, remembering where they were headed. The user
// comes from the reactive auth state, so signing in re-renders the guard
// without a page reload (FE-03).
const AuthRoute = ({ element, render: renderProp }) => {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) {
    return <Navigate to={ROUTES.SIGNIN} replace state={{ from: location }} />;
  }
  return renderProp ? renderProp() : element;
};

export default AuthRoute;
