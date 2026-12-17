import axios from "axios";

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
      .catch((err) => {
        console.log(err);
        throw err;
      });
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
    return JSON.parse(localStorage.getItem("user"));
  }

  checkAuthority(user) {
    if (!user) {
      window.location.href.replace("/signin");
    }
  }
}

export default new AuthenticationService();
