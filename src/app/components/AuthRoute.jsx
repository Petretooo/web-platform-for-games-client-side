import React, { useState } from "react";
import { Redirect, Route } from "react-router-dom";
import AuthenticationService from "../services/AuthenticationService";
import { ROUTES } from "../constants/routes";

// Accepts either `component` (rendered with the route props) or `render`
// (called with the route props), so routes that need extra props - e.g.
// MultiplayerRoomPage's per-game config - can use the render form.
const AuthRoute = ({ component: Component, render: renderProp, ...rest }) => {
  // Read the stored user once on mount instead of on every render.
  const [user] = useState(() => AuthenticationService.getCurrentUser());
  return (
    <Route
      {...rest}
      render={(props) =>
        user ? (
          renderProp ? (
            renderProp(props)
          ) : (
            <Component {...props} />
          )
        ) : (
          <Redirect to={ROUTES.SIGNIN} />
        )
      }
    />
  );
};

export default AuthRoute;
