import apiClient from "./apiClient";
import { API } from "../constants/api";

class GameStatsService {
  async getGameStatsId(gameId) {
    return await apiClient.get(`${API.GAME_STATS}/${gameId}`).then((res) => res.data);
  }
}

export default new GameStatsService();
