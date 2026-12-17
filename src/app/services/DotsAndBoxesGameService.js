import axios from "axios";

const getAllGames = "/api/v1/games/dotsandboxes";
const getGameById = "/api/v1/games/dotsandboxes/";
const postGame = "/api/v1/games/dotsandboxes";

class DotsAndBoxesGameService {
  async getAllGames() {
    return await axios.get(getAllGames).then((res) => res.data);
  }

  async getGameById(id) {
    return await axios.get(getGameById + id).then((res) => res.data);
  }

  async postGame() {
    return await axios.post(postGame);
  }
}

export default new DotsAndBoxesGameService();
