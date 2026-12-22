import { useEffect, useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { Container } from "reactstrap";
import { Alert } from "reactstrap";
import BackendService from "../../services/BackendService";

const AdminPage = () => {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    BackendService.getAdminBoard().then(
      (response) => setContent(response.data),
      (error) => {
        setError(error.toString());
      },
    );
  }, []);

  return (
    <div>
      <AppNavbar />
      <Container fluid>
        {content ? (
          <div style={{ marginTop: "20px" }}>
            <Alert variant="info">
              <h2>{content}</h2>
            </Alert>
          </div>
        ) : (
          <div style={{ marginTop: "20px" }}>
            <Alert variant="danger">{error}</Alert>
          </div>
        )}
      </Container>
    </div>
  );
};

export default AdminPage;
