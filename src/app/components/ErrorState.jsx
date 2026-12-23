import { Alert, Button } from "reactstrap";

/**
 * Full-section error indicator for a failed API request, with an optional
 * retry action. The message should come from {@code errorMessage()} so the
 * server's ProblemDetail detail is shown instead of a raw axios error.
 *
 * @param {{ message: string, onRetry?: () => void }} props
 */
const ErrorState = ({ message, onRetry }) => (
  <Alert color="danger" role="alert" className="my-4">
    <p className="mb-0">{message}</p>
    {onRetry && (
      <Button color="danger" className="mt-2" onClick={onRetry}>
        Try again
      </Button>
    )}
  </Alert>
);

export default ErrorState;
