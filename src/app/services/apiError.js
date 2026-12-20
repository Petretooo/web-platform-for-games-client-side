// Single error-handling convention for the service layer.
//
// Services never log and never swallow errors: a failed request rejects
// with an Error normalized by normalizeApiError() (message + HTTP status
// taken from the axios response when available), and callers handle the
// rejection (UI state, navigation, ...). Use handleApiError as the
// rejection handler, e.g.:
//
//   return axios.post(url, body).catch(handleApiError);

export function normalizeApiError(error) {
  const response = error && error.response;
  const serverMessage =
    response && (response.data && response.data.message ? response.data.message : response.data);
  const message =
    typeof serverMessage === "string" && serverMessage
      ? serverMessage
      : error && error.message
      ? error.message
      : "Request failed";

  const normalized = new Error(message);
  normalized.status = response ? response.status : undefined;
  normalized.response = response;
  normalized.cause = error;
  return normalized;
}

export function handleApiError(error) {
  throw normalizeApiError(error);
}
