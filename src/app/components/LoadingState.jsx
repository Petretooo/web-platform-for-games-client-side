import { Spinner } from "reactstrap";

/**
 * Full-section loading indicator for a page or panel that is waiting on an
 * API request. Announced politely to assistive technology.
 *
 * @param {{ message?: string }} props
 */
const LoadingState = ({ message = "Loading…" }) => (
  <div className="text-center my-4" role="status" aria-live="polite">
    <Spinner color="primary" />
    <p className="mt-2">{message}</p>
  </div>
);

export default LoadingState;
