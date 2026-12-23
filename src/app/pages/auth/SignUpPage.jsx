import { useId, useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { Container, Form, FormGroup, Input, Label, Row, Col } from "reactstrap";
import { Alert } from "react-bootstrap";

import AuthenticationService from "../../services/AuthenticationService";
import { errorMessage } from "../../services/apiError";

import "../../css/pages/signUp.css";

const EMAIL_PATTERN =
  /^(([^<>()[\].,;:\s@"]+(\.[^<>()[\].,;:\s@"]+)*)|(".+"))@(([^<>()[\].,;:\s@"]+\.)+[^<>()[\].,;:\s@"]{2,})$/i;

const isFormValid = (errors) => !Object.values(errors).some((value) => value.length > 0);

const SignUpPage = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [successful, setSuccessful] = useState(false);
  const [isValidForm, setIsValidForm] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({
    username: "",
    email: "",
    password: "",
  });
  const usernameId = useId();
  const emailId = useId();
  const passwordId = useId();

  const handleChange = (event) => {
    const { name, value } = event.target;

    const nextErrors = { ...errors };
    switch (name) {
      case "username":
        nextErrors.username = value.length < 5 ? "Username must be 5 characters long!" : "";
        setUsername(value);
        break;
      case "email":
        nextErrors.email = EMAIL_PATTERN.test(value) ? "" : "Email is not valid!";
        setEmail(value);
        break;
      case "password":
        nextErrors.password = value.length < 8 ? "Password must be 8 characters long!" : "";
        setPassword(value);
        break;
      default:
        break;
    }

    setErrors(nextErrors);
  };

  const handleSignUp = async (event) => {
    event.preventDefault();
    const valid = isFormValid(errors);
    setIsValidForm(valid);
    if (!valid) {
      return;
    }
    setIsSubmitting(true);
    try {
      await AuthenticationService.register(username, email, password);
      setMessage("Successful created account!");
      setSuccessful(true);
    } catch (error) {
      setSuccessful(false);
      setMessage(errorMessage(error, "Could not create the account."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <AppNavbar />
      <Container fluid>
        <Row>
          <Col sm="12" md={{ size: 4, offset: 4 }}>
            <h2>Register User</h2>
            <Form onSubmit={handleSignUp}>
              <FormGroup>
                <Label htmlFor={usernameId}>Username</Label>
                <Input
                  type="text"
                  placeholder="Enter username"
                  name="username"
                  id={usernameId}
                  value={username}
                  autoComplete="username"
                  onChange={handleChange}
                />
                {errors.username && <Alert variant="danger">{errors.username}</Alert>}
              </FormGroup>

              <FormGroup>
                <Label htmlFor={emailId}>Email</Label>
                <Input
                  required
                  type="text"
                  placeholder="Enter Email"
                  name="email"
                  id={emailId}
                  value={email}
                  autoComplete="email"
                  onChange={handleChange}
                />
                {errors.email && <Alert variant="danger">{errors.email}</Alert>}
              </FormGroup>

              <FormGroup>
                <Label htmlFor={passwordId}>Password</Label>
                <Input
                  required
                  type="password"
                  placeholder="Enter Password"
                  name="password"
                  id={passwordId}
                  value={password}
                  autoComplete="password"
                  onChange={handleChange}
                />
                {errors.password && <Alert variant="danger">{errors.password}</Alert>}
              </FormGroup>

              <button type="submit" className="sign-up" disabled={isSubmitting}>
                {isSubmitting ? "Creating…" : "Create"}
              </button>
              {!isValidForm && (
                <Alert variant="danger">Please check the inputs again!</Alert>
              )}
              {message && (
                <Alert variant={successful ? "success" : "danger"}>{message}</Alert>
              )}
            </Form>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default SignUpPage;
