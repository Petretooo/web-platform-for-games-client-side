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
import "../css/navbarStyle.css";

const NavbarMultiplayer = () => {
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
    history.push("/home");
    history.go(0);
  };

  const toggle = () => {
    setIsOpen(!isOpen);
  };

  return (
    <Navbar color="dark" dark expand="md">
      <NavbarBrand tag={Link} to="/home">
        Social gaming platform
      </NavbarBrand>
      <Nav className="mr-auto">
        <NavLink href="/home">Home</NavLink>
        {showUser && <NavLink href="/user">User</NavLink>}
        {showUser && <NavLink href="/hangman">Hangman</NavLink>}
        {showUser && <NavLink href="/dotsandboxes">Dots and boxes</NavLink>}
        {showAdmin && <NavLink href="/admin">Admin</NavLink>}
      </Nav>
      <NavbarToggler onClick={toggle} />
      <Collapse isOpen={isOpen} navbar>
        {login ? (
          <Nav className="ml-auto">
            <NavbarText>Welcome, </NavbarText>
            <NavLink className="profileLink" href="/profile">
              {username}
            </NavLink>
            <NavLink href="#" onClick={signOut}>
              Sign Out
            </NavLink>
          </Nav>
        ) : (
          <Nav className="ml-auto">
            <NavLink href="/signin">Sign In</NavLink>
            <NavLink href="/signup">Sign Up</NavLink>
          </Nav>
        )}
      </Collapse>
    </Navbar>
  );
};

export default withRouter(NavbarMultiplayer);
