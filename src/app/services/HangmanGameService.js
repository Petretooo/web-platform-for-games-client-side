import axios from "axios";

const getAllGames = "/api/v1/games/hangman";
const getGameById = "/api/v1/games/hangman/";
const postGame = "/api/v1/games/hangman/create/";
const updateGame = "/api/v1/games/hangman/";
const getAlphabet = "/api/v1/alphabet/";
const getUsedLetters = "/api/v1/games/hangman/letters/";

class HangmanGameService {
  async getAllGames() {
    return await axios.get(getAllGames).then((res) => res.data);
  }

  async getGameById(id) {
    return await axios.get(getGameById + id).then((res) => res.data);
  }

  async getCurrentGameAlphabet(id) {
    return await axios.get(getAlphabet + id).then((response) => response.data);
  }

  async getUsedLetters(id) {
    return await axios
      .get(getUsedLetters + id)
      .then((response) => response.data);
  }

  async postGame(username) {
    console.log(username);
    return await axios.post(postGame + username);
  }

  async updateGame(id, letter) {
    return await axios.put(updateGame + id + `?letter=${letter}`);
  }
}

export default new HangmanGameService();
