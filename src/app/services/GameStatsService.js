import apiClient from "./apiClient";
import { gamesApi } from "../constants/api";

class GameStatsService {
  getGameStats(gameId) {
    return apiClient.get(`${gamesApi("hangman")}/${gameId}/stats`).then(({ data }) => data);
  }
}

export default new GameStatsService();
