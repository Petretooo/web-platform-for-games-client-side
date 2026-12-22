import apiClient from "./apiClient";
import { API } from "../constants/api";
import { ROUTES } from "../constants/routes";
import { STORAGE_KEYS } from "../constants/storageKeys";
import { getStoredJson, removeItem, setStoredJson } from "../utils/storage";

class AuthenticationService {
  signin = (username, password) => {
    return apiClient.post(API.AUTH_TOKENS, { username, password }).then((response) => {
      if (response.data.accessToken) {
        setStoredJson(STORAGE_KEYS.USER, response.data);
      }
      return response.data;
    });
  };

  signOut() {
    removeItem(STORAGE_KEYS.USER);
  }

  register = async (username, email, password) => {
    return apiClient.post(API.AUTH_REGISTRATIONS, {
      username,
      email,
      password,
    });
  };

  getCurrentUser() {
    // Corrupt stored user: treat as signed out instead of crashing.
    return getStoredJson(STORAGE_KEYS.USER);
  }

  checkAuthority(user) {
    if (!user) {
      // String.prototype.replace() returns a new string and navigates
      // nowhere; assign the href to actually redirect.
      window.location.href = ROUTES.SIGNIN;
      return false;
    }
    return true;
  }
}

export default new AuthenticationService();
