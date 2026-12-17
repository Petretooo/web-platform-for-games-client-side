import axios from "axios";

const users = "/api/v1/users";
const userBy = "/api/v1/users/";
const userAuth = "/api/v1/users/auth";
const createUser = "/api/v1/users";
const updateUser = "/api/v1/users/";
class UserService {
  async getAllUsers() {
    return await axios.get(users).then((res) => res.data);
  }

  async getAuthUser() {
    return await axios.get(userAuth).then((res) => res.data);
  }

  async getUserByName(username) {
    return await axios.get(userBy + `${username}`).then((res) => res.data);
  }

  async getUserById(userId) {
    return await axios.get(userBy + `${userId}`).then((res) => res.data);
  }

  async postGame(username, email, password) {
    return await axios.post(
      createUser + `?username=${username}&email=${email}&password=${password}`
    );
  }

  async postUser(gameId, username, email, password) {
    return await axios.put(
      updateUser +
        gameId +
        `?username=${username}&email=${email}&password=${password}`
    );
  }

  async deleteUser(gameId) {
    return await axios.delete(userBy + gameId);
  }
}

export default new UserService();
