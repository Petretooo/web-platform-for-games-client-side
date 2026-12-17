import React, { useEffect } from "react";
import { Redirect, Route } from "react-router-dom";
import AuthenticationService from "../services/AuthenticationService";

const AuthRoute = ({ component: Component, ...rest }) => {
  useEffect(() => {});

  return (
    <Route
      {...rest}
      render={(props) =>
        AuthenticationService.getCurrentUser() ? (
          <Component {...props} />
        ) : (
          <Redirect to="/signin" />
        )
      }
    />
  );
};

export default AuthRoute;
