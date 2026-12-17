import axios from "axios";

const getGameStatsByGameId = "/api/v1/game/stats/";

class GameStatsService {
  async getGameStatsId(gameId) {
    return await axios
      .get(getGameStatsByGameId + gameId)
      .then((res) => res.data);
  }
}

export default new GameStatsService();
