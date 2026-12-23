import { useCallback, useEffect, useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { Container } from "reactstrap";
import { Alert } from "reactstrap";
import BackendService from "../../services/BackendService";
import { errorMessage } from "../../services/apiError";
import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";

const AdminPage = () => {
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadAdminBoard = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const response = await BackendService.getAdminBoard();
      setContent(response.data);
    } catch (err) {
      setError(errorMessage(err, "Could not load the admin board."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminBoard();
  }, [loadAdminBoard]);

  return (
    <div>
      <AppNavbar />
      <Container fluid>
        {isLoading ? (
          <LoadingState message="Loading admin board…" />
        ) : error ? (
          <ErrorState message={error} onRetry={loadAdminBoard} />
        ) : content ? (
          <div style={{ marginTop: "20px" }}>
            <Alert variant="info">
              <h2>{content}</h2>
            </Alert>
          </div>
        ) : null}
      </Container>
    </div>
  );
};

export default AdminPage;
