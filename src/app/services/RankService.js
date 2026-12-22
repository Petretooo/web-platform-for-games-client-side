import apiClient from "./apiClient";
import { API } from "../constants/api";

class RankService {
  async getRankTopTen() {
    return await apiClient.get(`${API.RANKINGS}?period=all-time`).then((res) => res.data);
  }

  async getRankTopMonth() {
    return await apiClient.get(`${API.RANKINGS}?period=month`).then((res) => res.data);
  }
}

export default new RankService();
