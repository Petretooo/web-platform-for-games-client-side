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
import "../css/appNavbar.css";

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
      // localStorage.removeItem("user");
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
    history.push("/home");
    history.go(0);
  };

  const toggle = () => {
    setIsOpen(!isOpen);
  };

  return (
    <Navbar className="nav-component">
      <NavbarBrand className="logo" tag={Link} to="/home">
        Web gaming platform
      </NavbarBrand>
      <Nav>
        <NavLink className="nav-links-central" href="/home">
          Home
        </NavLink>
        <NavLink className="nav-links-central" href="/stats">
          Stats
        </NavLink>
        {showUser && (
          <NavLink className="nav-links-central" href="/hangman">
            Hangman
          </NavLink>
        )}
        {showUser && (
          <NavLink className="nav-links-central" href="/tictactoe">
            Tic-Tac-Toe
          </NavLink>
        )}
        {showUser && (
          <NavLink className="nav-links-central" href="/dotsandboxes">
            Dots and boxes
          </NavLink>
        )}
        {showAdmin && (
          <NavLink className="nav-links-central" href="/admin">
            Admin
          </NavLink>
        )}
      </Nav>
      <NavbarToggler onClick={toggle} />
      {login ? (
        <Nav>
          <NavbarText className="welcome-message">Welcome, </NavbarText>
          <NavLink className="userlink" href="/profile">
            {username}
          </NavLink>
          <NavLink className="endlinks" href="#" onClick={signOut}>
            Sign Out
          </NavLink>
        </Nav>
      ) : (
        <Nav>
          <NavLink className="endlinks" href="/signin">
            Sign In
          </NavLink>
          <NavLink className="endlinks" href="/signup">
            Sign Up
          </NavLink>
        </Nav>
      )}
    </Navbar>
  );
};

export default withRouter(AppNavbar);
