import { useState } from "react";
import {
  Nav,
  Navbar,
  NavbarBrand,
  NavbarToggler,
  NavbarText,
  NavLink,
} from "reactstrap";
import { Link, useNavigate } from "react-router-dom";
import AuthenticationService from "../services/AuthenticationService";
import { ROUTES, gameHomeRoute } from "../constants/routes";
import "../css/components/appNavbar.css";

const AppNavbar = () => {
  const [user] = useState(() => AuthenticationService.getCurrentUser());
  const navigate = useNavigate();

  const isLoggedIn = Boolean(user);
  const isAdmin = Boolean(user?.authorities?.some((authority) => authority.authority === "ROLE_ADMIN"));

  const handleSignOut = () => {
    AuthenticationService.signOut();
    navigate(ROUTES.HOME);
    navigate(0);
  };

  return (
    <Navbar className="nav-component">
      <NavbarBrand className="logo" tag={Link} to={ROUTES.HOME}>
        Web gaming platform
      </NavbarBrand>
      <Nav>
        <NavLink className="nav-links-central" href={ROUTES.HOME}>
          Home
        </NavLink>
        <NavLink className="nav-links-central" href={ROUTES.STATS}>
          Stats
        </NavLink>
        {isLoggedIn && (
          <NavLink className="nav-links-central" href={ROUTES.HANGMAN}>
            Hangman
          </NavLink>
        )}
        {isLoggedIn && (
          <NavLink className="nav-links-central" href={gameHomeRoute("tictactoe")}>
            Tic-Tac-Toe
          </NavLink>
        )}
        {isLoggedIn && (
          <NavLink className="nav-links-central" href={gameHomeRoute("dotsandboxes")}>
            Dots and boxes
          </NavLink>
        )}
        {isAdmin && (
          <NavLink className="nav-links-central" href={ROUTES.ADMIN}>
            Admin
          </NavLink>
        )}
      </Nav>
      <NavbarToggler />
      {isLoggedIn ? (
        <Nav>
          <NavbarText className="welcome-message">Welcome, </NavbarText>
          <NavLink className="userlink" href={ROUTES.PROFILE}>
            {user.username}
          </NavLink>
          <NavLink className="endlinks" href="#" onClick={handleSignOut}>
            Sign Out
          </NavLink>
        </Nav>
      ) : (
        <Nav>
          <NavLink className="endlinks" href={ROUTES.SIGNIN}>
            Sign In
          </NavLink>
          <NavLink className="endlinks" href={ROUTES.SIGNUP}>
            Sign Up
          </NavLink>
        </Nav>
      )}
    </Navbar>
  );
};

export default AppNavbar;
