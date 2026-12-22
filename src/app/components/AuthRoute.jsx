import { useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import AuthenticationService from "../services/AuthenticationService";
import { ROUTES } from "../constants/routes";

// Accepts either `element` (rendered as-is) or `render` (called for extra
// props), so routes that need extra props - e.g. MultiplayerRoomPage's
// per-game config - can use the render form. Unauthenticated visitors are
// redirected to sign-in, remembering where they were headed.
const AuthRoute = ({ element, render: renderProp }) => {
  // Read the stored user once on mount instead of on every render.
  const [user] = useState(() => AuthenticationService.getCurrentUser());
  const location = useLocation();
  if (!user) {
    return <Navigate to={ROUTES.SIGNIN} replace state={{ from: location }} />;
  }
  return renderProp ? renderProp() : element;
};

export default AuthRoute;
