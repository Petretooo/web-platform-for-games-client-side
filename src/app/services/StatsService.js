import apiClient from "./apiClient";
import { API } from "../constants/api";

class StatsService {
  async getAllStats() {
    return await apiClient.get(API.STATS).then((res) => res.data);
  }

  async getAllStatsByTitle(title) {
    return await apiClient.get(`${API.STATS}/${title}`).then((res) => res.data);
  }
}

export default new StatsService();
