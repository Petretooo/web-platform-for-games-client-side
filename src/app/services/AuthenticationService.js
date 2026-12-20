import axios from "axios";
import { handleApiError } from "./apiError";

class AuthenticationService {
  signin = (username, password) => {
    return axios
      .post("/api/auth/signin", { username, password })
      .then((response) => {
        if (response.data.accessToken) {
          localStorage.setItem("user", JSON.stringify(response.data));
        }
        return response.data;
      })
      .catch(handleApiError);
  };

  signOut() {
    localStorage.removeItem("user");
  }

  register = async (username, email, password) => {
    return axios.post("/api/auth/signup", {
      username,
      email,
      password,
    });
  };

  getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch (e) {
      // Corrupt stored user: treat as signed out instead of crashing.
      return null;
    }
  }

  checkAuthority(user) {
    if (!user) {
      // String.prototype.replace() returns a new string and navigates
      // nowhere; assign the href to actually redirect.
      window.location.href = "/signin";
      return false;
    }
    return true;
  }
}

export default new AuthenticationService();
