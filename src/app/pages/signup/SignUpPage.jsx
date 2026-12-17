import React, { useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { Container } from "reactstrap";
import { Button, Form, FormGroup, Input, Label, Row, Col } from "reactstrap";
import { Alert } from "react-bootstrap";

import Authentication from "../../services/AuthenticationService";

import "../../css/signUp.css";

const validEmailRegex = RegExp(
  /^(([^<>()[\].,;:\s@"]+(\.[^<>()[\].,;:\s@"]+)*)|(".+"))@(([^<>()[\].,;:\s@"]+\.)+[^<>()[\].,;:\s@"]{2,})$/i
);

const validateForm = (errors) => {
  let valid = true;
  Object.values(errors).forEach((val) => val.length > 0 && (valid = false));
  return valid;
};

const SignUp = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [successful, setSuccessful] = useState(false);
  const [validForm, setValidForm] = useState(true);
  const [errors, setErrors] = useState({
    username: "",
    email: "",
    password: "",
  });

  const changeHandler = (event) => {
    const { name, value } = event.target;

    switch (name) {
      case "username":
        errors.username =
          value.length < 5 ? "Username must be 5 characters long!" : "";
        setUsername(value);
        break;
      case "email":
        errors.email = validEmailRegex.test(value) ? "" : "Email is not valid!";
        setEmail(value);
        break;
      case "password":
        errors.password =
          value.length < 8 ? "Password must be 8 characters long!" : "";
        setPassword(value);
        break;
      default:
        break;
    }

    setErrors(errors, () => {
      console.log(errors);
    });
  };

  const signUp = (e) => {
    e.preventDefault();
    const valid = validateForm(errors);
    setValidForm(valid);
    if (valid) {
      Authentication.register(username, email, password).then(
        (response) => {
          setMessage("Successful created account!");
          setSuccessful(true);
        },
        (error) => {
          console.log("Fail! Error = " + error.toString());
          setSuccessful(false);
          setMessage(error.toString());
        }
      );
    }
  };

  const showAlert = () => {
    if (message) {
      if (successful) {
        return <Alert variant="success">{message}</Alert>;
      } else {
        return <Alert variant="danger">{message}</Alert>;
      }
    }
  };

  return (
    <div>
      <AppNavbar />
      <Container fluid>
        <Row>
          <Col sm="12" md={{ size: 4, offset: 4 }}>
            <h2>Register User</h2>
            <Form onSubmit={signUp}>
              <FormGroup controlId="forUsername">
                <Label for="username">Username</Label>
                <Input
                  type="text"
                  placeholder="Enter username"
                  name="username"
                  id="username"
                  value={username}
                  autoComplete="username"
                  onChange={changeHandler}
                />
                {errors.username && (
                  <Alert variant="danger">{errors.username}</Alert>
                )}
              </FormGroup>

              <FormGroup controlId="formEmail">
                <Label for="email">Email</Label>
                <Input
                  required
                  type="text"
                  placeholder="Enter Email"
                  name="email"
                  id="email"
                  value={email}
                  autoComplete="email"
                  onChange={changeHandler}
                />
                {errors.email && <Alert variant="danger">{errors.email}</Alert>}
              </FormGroup>

              <FormGroup controlId="formPassword">
                <Label for="password">Password</Label>
                <Input
                  required
                  type="password"
                  placeholder="Enter Password"
                  name="password"
                  id="password"
                  value={password}
                  autoComplete="password"
                  onChange={changeHandler}
                />
                {errors.password && (
                  <Alert key="errorspassword" variant="danger">
                    {errors.password}
                  </Alert>
                )}
              </FormGroup>

              <button type="submit" className="sign-up">
                Create
              </button>
              {!validForm && (
                <Alert key="validForm" variant="danger">
                  Please check the inputs again!
                </Alert>
              )}
              <div>{showAlert()}</div>
            </Form>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default SignUp;
