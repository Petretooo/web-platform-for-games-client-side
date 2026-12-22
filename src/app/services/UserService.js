import apiClient from "./apiClient";
import { API } from "../constants/api";

class UserService {
  getAllUsers() {
    return apiClient.get(API.USERS).then(({ data }) => data);
  }

  getAuthenticatedUser() {
    return apiClient.get(API.AUTH_ME).then(({ data }) => data);
  }

  getUserByUsername(username) {
    return apiClient.get(`${API.USERS}/by-username/${username}`).then(({ data }) => data);
  }

  getUserById(userId) {
    return apiClient.get(`${API.USERS}/${userId}`).then(({ data }) => data);
  }

  createUser(username, email, password) {
    return apiClient.post(API.USERS, { username, email, password });
  }

  deleteUser(userId) {
    return apiClient.delete(`${API.USERS}/${userId}`);
  }
}

export default new UserService();
