import apiClient from "./apiClient";
import { API } from "../constants/api";

class StatsService {
  getAllStats() {
    return apiClient.get(API.STATISTICS).then(({ data }) => data);
  }

  getStatsByGameTitle(gameTitle) {
    return apiClient.get(`${API.STATISTICS}?gameTitle=${gameTitle}`).then(({ data }) => data);
  }
}

export default new StatsService();
