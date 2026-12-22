// Single error-handling convention for the service layer.
//
// Services never log and never swallow errors: a failed request rejects
// with an Error normalized by normalizeApiError() (message + HTTP status
// taken from the axios response when available), and callers handle the
// rejection (UI state, navigation, ...). apiClient's response interceptor
// applies this to every request, so services do not need per-call
// handlers; handleApiError remains for code that still catches manually.

export function normalizeApiError(error) {
  // Already normalized (e.g. by apiClient's response interceptor):
  // re-normalizing would drop the HTTP status, so pass it through.
  if (error && error.__apiError) {
    return error;
  }
  const response = error && error.response;
  // API-02: error bodies are RFC 7807 ProblemDetails, whose human-readable
  // text lives in `detail`; legacy bodies used `message`.
  const serverMessage =
    response && response.data
      ? response.data.detail || response.data.message || response.data
      : undefined;
  const message =
    typeof serverMessage === "string" && serverMessage
      ? serverMessage
      : error && error.message
      ? error.message
      : "Request failed";

  const normalized = new Error(message);
  normalized.__apiError = true;
  normalized.status = response ? response.status : undefined;
  normalized.response = response;
  normalized.cause = error;
  return normalized;
}

export function handleApiError(error) {
  throw normalizeApiError(error);
}
