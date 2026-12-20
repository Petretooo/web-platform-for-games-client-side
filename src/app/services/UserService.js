import apiClient from "./apiClient";
import { API } from "../constants/api";

class UserService {
  async getAllUsers() {
    return await apiClient.get(API.USERS).then((res) => res.data);
  }

  async getAuthUser() {
    return await apiClient.get(API.USERS_AUTH).then((res) => res.data);
  }

  async getUserByName(username) {
    return await apiClient.get(`${API.USERS}/${username}`).then((res) => res.data);
  }

  async getUserById(userId) {
    return await apiClient.get(`${API.USERS}/${userId}`).then((res) => res.data);
  }

  async postGame(username, email, password) {
    return await apiClient.post(
      `${API.USERS}?username=${username}&email=${email}&password=${password}`,
    );
  }

  async postUser(gameId, username, email, password) {
    return await apiClient.put(
      `${API.USERS}/${gameId}?username=${username}&email=${email}&password=${password}`,
    );
  }

  async deleteUser(gameId) {
    return await apiClient.delete(`${API.USERS}/${gameId}`);
  }
}

export default new UserService();
