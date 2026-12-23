// In-memory session for the signed-in user (SEC-09).
//
// The access token is held only in this module's memory: it is never
// written to localStorage/sessionStorage, never placed in a URL, and
// disappears on page reload (the user signs in again). The backend is
// stateless (SEC-08), so the token is the only credential and memory is
// the safest place for it. AuthenticationService, the apiClient
// interceptor and the STOMP connection all read through here.
let currentUser = null;

export function getCurrentUser() {
  return currentUser;
}

export function setCurrentUser(user) {
  currentUser = user;
}

export function clearCurrentUser() {
  currentUser = null;
}

export default getCurrentUser;
