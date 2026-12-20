import apiClient from "./apiClient";
import { API } from "../constants/api";

// TEST SERVICE. The auth interceptor and error normalization live in
// apiClient, so this service (like every other) just issues requests.
class BackendService {
  async getAllHo() {
    return await apiClient.get(API.TEST_ALL);
  }

  async getUserBoard() {
    return await apiClient.get(API.TEST_USER);
  }

  async getPmBoard() {
    return await apiClient.get(API.TEST_PM);
  }

  async getAdminBoard() {
    return await apiClient.get(API.TEST_ADMIN);
  }
}

export default new BackendService();
