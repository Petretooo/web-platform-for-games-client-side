import { useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { Link } from "react-router-dom";
import { Button, Container } from "reactstrap";
import { Alert } from "react-bootstrap";

import AuthenticationService from "../../services/AuthenticationService";
import { ROUTES } from "../../constants/routes";

const formatAuthorities = (authorities) =>
  authorities.map((authority) => authority.authority).join(" ");

const ProfilePage = () => {
  const [user] = useState(() => AuthenticationService.getCurrentUser());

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
                <li>Authorities: {formatAuthorities(user.authorities)}</li>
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

export default ProfilePage;
