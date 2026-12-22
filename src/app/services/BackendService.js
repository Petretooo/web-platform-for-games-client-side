import apiClient from "./apiClient";
import { API } from "../constants/api";

// TEST SERVICE. The auth interceptor and error normalization live in
// apiClient, so this service (like every other) just issues requests.
class BackendService {
  getAllBoard() {
    return apiClient.get(API.TEST_ALL);
  }

  getUserBoard() {
    return apiClient.get(API.TEST_USER);
  }

  getPmBoard() {
    return apiClient.get(API.TEST_PM);
  }

  getAdminBoard() {
    return apiClient.get(API.TEST_ADMIN);
  }
}

export default new BackendService();
