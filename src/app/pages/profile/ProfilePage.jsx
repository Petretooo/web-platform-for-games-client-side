import React, { useEffect, useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { Link } from "react-router-dom";
import { Button, Container } from "reactstrap";
import { Alert } from "react-bootstrap";

import AuthenticationService from "../../services/AuthenticationService";
import { ROUTES } from "../../constants/routes";

const Profile = () => {
  const [user, setUser] = useState(undefined);
  const [roles, setRoles] = useState("");

  useEffect(() => {
    const fetchUser = AuthenticationService.getCurrentUser();
    setUser(fetchUser);
    if (fetchUser) {
      setRoles(userAuthorities(fetchUser.authorities));
    }
  }, []);

  const userAuthorities = (authorities) => {
    let auth = "";
    authorities.forEach((authority) => {
      auth = auth + " " + authority.authority;
    });
    return auth;
  };

  return (
    <div>
      <AppNavbar />
      <Container fluid>
        {user && user.accessToken ? (
          <div style={{ marginTop: "20px" }}>
            <Alert variant="info">
              <h2>User Info</h2>
              <ul>
                <li>Username: {user.username}</li>
                <li>Access Token: {user.accessToken}</li>
                <li>Authorities: {roles}</li>
                <li>Id: {user.userId}</li>
              </ul>
            </Alert>
          </div>
        ) : (
          <div style={{ marginTop: "20px" }}>
            <Alert variant="primary">
              <h2>Profile Component</h2>
              <Button color="success">
                <Link to={ROUTES.SIGNIN}>
                  <span style={{ color: "white" }}>Login</span>
                </Link>
              </Button>
            </Alert>
          </div>
        )}
      </Container>
    </div>
  );
};

export default Profile;
