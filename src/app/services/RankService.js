import apiClient from "./apiClient";
import { API } from "../constants/api";

class RankService {
  async getRankTopTen() {
    return await apiClient.get(API.RANK_TOP_TEN).then((res) => res.data);
  }

  async getRankTopMonth() {
    return await apiClient.get(API.RANK_TOP_MONTH).then((res) => res.data);
  }
}

export default new RankService();
