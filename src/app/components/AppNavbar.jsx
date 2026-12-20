import React, { useEffect, useState } from "react";
import {
  Collapse,
  Nav,
  Navbar,
  NavbarBrand,
  NavbarToggler,
  NavbarText,
  NavItem,
  NavLink,
} from "reactstrap";
import { Link } from "react-router-dom";
import { withRouter, useHistory } from "react-router-dom";
import AuthenticationService from "../services/AuthenticationService";
import { ROUTES, gameHomeRoute } from "../constants/routes";
import "../css/components/appNavbar.css";

const AppNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [username, setUsername] = useState(undefined);
  const [login, setLogin] = useState(false);
  const history = useHistory();

  useEffect(() => {
    const user = AuthenticationService.getCurrentUser();

    if (user) {
      const roles = [];
      user.authorities.forEach((authority) => {
        roles.push(authority.authority);
      });

      setShowUser(true);
      setShowAdmin(roles.includes("ROLE_ADMIN"));
      setLogin(true);
      setUsername(user.username);
    }
  }, []);

  const signOut = () => {
    AuthenticationService.signOut();
    history.push(ROUTES.HOME);
    history.go(0);
  };

  const toggle = () => {
    setIsOpen(!isOpen);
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
        {showUser && (
          <NavLink className="nav-links-central" href={ROUTES.HANGMAN}>
            Hangman
          </NavLink>
        )}
        {showUser && (
          <NavLink className="nav-links-central" href={gameHomeRoute("tictactoe")}>
            Tic-Tac-Toe
          </NavLink>
        )}
        {showUser && (
          <NavLink className="nav-links-central" href={gameHomeRoute("dotsandboxes")}>
            Dots and boxes
          </NavLink>
        )}
        {showAdmin && (
          <NavLink className="nav-links-central" href={ROUTES.ADMIN}>
            Admin
          </NavLink>
        )}
      </Nav>
      <NavbarToggler onClick={toggle} />
      {login ? (
        <Nav>
          <NavbarText className="welcome-message">Welcome, </NavbarText>
          <NavLink className="userlink" href={ROUTES.PROFILE}>
            {username}
          </NavLink>
          <NavLink className="endlinks" href="#" onClick={signOut}>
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

export default withRouter(AppNavbar);
