import React, { useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useHistory } from "react-router-dom";
import { Container } from "reactstrap";
import { Form, Alert, FormGroup, Label, Row, Col } from "reactstrap";
import AuthenticationService from "../../services/AuthenticationService";
import "../../css/signIn.css";

const SignIn = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const history = useHistory();

  const changeHandler = (event) => {
    const { name, value } = event.target;

    switch (name) {
      case "username":
        setUsername(value);
        break;
      case "password":
        setPassword(value);
        break;
      default:
        setError(value);
        break;
    }
  };

  const doLogin = async (event) => {
    event.preventDefault();

    AuthenticationService.signin(username, password).then(
      () => {
        history.push("/");
      },
      (error) => {
        console.log("Login fail: error = { " + error.toString() + " }");
        setError(
          "Can not signin successfully ! Please check username/password again"
        );
      }
    );
  };

  return (
    <div>
      <AppNavbar />
      <Container fluid>
        <Row style={{ marginTop: "20px" }}>
          <Col sm="12" md={{ size: 3, offset: 4 }}>
            <Form onSubmit={doLogin}>
              <FormGroup>
                <Label for="username">
                  <strong>Username</strong>
                </Label>
                <input
                  className="input-data"
                  type="text"
                  name="username"
                  id="username"
                  value={username}
                  placeholder="Enter username"
                  autoComplete="username"
                  onChange={changeHandler}
                />
              </FormGroup>

              <FormGroup>
                <Label for="password">
                  <strong>Password</strong>
                </Label>
                <input
                  className="input-data"
                  type="password"
                  name="password"
                  id="password"
                  value={password}
                  placeholder="Enter Password"
                  autoComplete="password"
                  onChange={changeHandler}
                />
              </FormGroup>

              <button type="submit" className="sign-in">
                Sign In
              </button>
              {error && <Alert color="danger">{error}</Alert>}
            </Form>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default SignIn;
