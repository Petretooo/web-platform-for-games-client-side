import apiClient from "./apiClient";
import { API } from "../constants/api";

class RankService {
  getAllTimeRankings() {
    return apiClient.get(`${API.RANKINGS}?period=all-time`).then(({ data }) => data);
  }

  getMonthlyRankings() {
    return apiClient.get(`${API.RANKINGS}?period=month`).then(({ data }) => data);
  }
}

export default new RankService();
