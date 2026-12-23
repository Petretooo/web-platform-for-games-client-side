import apiClient from "./apiClient";
import { API } from "../constants/api";
import { ROUTES } from "../constants/routes";
import { clearCurrentUser, getCurrentUser, setCurrentUser } from "./authSession";

// Sign-in / sign-up over the auth API. The signed-in user (including the
// access token) lives only in memory via authSession (SEC-09) - never in
// persistent browser storage.
class AuthenticationService {
  signin(username, password) {
    return apiClient.post(API.AUTH_TOKENS, { username, password }).then((response) => {
      if (response.data.accessToken) {
        setCurrentUser(response.data);
      }
      return response.data;
    });
  }

  signOut() {
    clearCurrentUser();
  }

  register(username, email, password) {
    return apiClient.post(API.AUTH_REGISTRATIONS, {
      username,
      email,
      password,
    });
  }

  getCurrentUser() {
    return getCurrentUser();
  }

  checkAuthority(user) {
    if (!user) {
      // Assign the href to actually redirect (String.prototype.replace()
      // would only return a new string and navigate nowhere).
      window.location.href = ROUTES.SIGNIN;
      return false;
    }
    return true;
  }
}

export default new AuthenticationService();
