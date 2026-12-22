import apiClient from "./apiClient";
import { gamesApi } from "../constants/api";

class GameStatsService {
  async getGameStatsId(gameId) {
    return await apiClient.get(`${gamesApi("hangman")}/${gameId}/stats`).then((res) => res.data);
  }
}

export default new GameStatsService();
