import { useId, useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useNavigate } from "react-router-dom";
import { Container, Form, FormGroup, Label, Row, Col, Alert } from "reactstrap";
import AuthenticationService from "../../services/AuthenticationService";
import { errorMessage } from "../../services/apiError";
import { ROUTES } from "../../constants/routes";
import "../../css/pages/signIn.css";

const SignInPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const usernameId = useId();
  const passwordId = useId();

  const handleChange = (event) => {
    const { name, value } = event.target;
    if (name === "username") {
      setUsername(value);
    } else if (name === "password") {
      setPassword(value);
    }
  };

  const handleSignIn = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      await AuthenticationService.signin(username, password);
      navigate(ROUTES.ROOT);
    } catch (err) {
      setError(
        errorMessage(err, "Can not signin successfully ! Please check username/password again"),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <AppNavbar />
      <Container fluid>
        <Row style={{ marginTop: "20px" }}>
          <Col sm="12" md={{ size: 3, offset: 4 }}>
            <Form onSubmit={handleSignIn}>
              <FormGroup>
                <Label htmlFor={usernameId}>
                  <strong>Username</strong>
                </Label>
                <input
                  className="input-data"
                  type="text"
                  name="username"
                  id={usernameId}
                  value={username}
                  placeholder="Enter username"
                  autoComplete="username"
                  onChange={handleChange}
                />
              </FormGroup>

              <FormGroup>
                <Label htmlFor={passwordId}>
                  <strong>Password</strong>
                </Label>
                <input
                  className="input-data"
                  type="password"
                  name="password"
                  id={passwordId}
                  value={password}
                  placeholder="Enter Password"
                  autoComplete="password"
                  onChange={handleChange}
                />
              </FormGroup>

              <button type="submit" className="sign-in" disabled={isSubmitting}>
                {isSubmitting ? "Signing in…" : "Sign In"}
              </button>
              {error && <Alert color="danger">{error}</Alert>}
            </Form>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default SignInPage;
