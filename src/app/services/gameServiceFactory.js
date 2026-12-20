import axios from "axios";
import { handleApiError } from "./apiError";

// One factory for the three per-game services (Hangman, Tic-Tac-Toe,
// Dots and Boxes). They differ only in their base path, plus Hangman which
// has alphabet / used-letters / update endpoints and creates a game for a
// specific username. Pass { hangmanExtras: true } for Hangman.
//
// Return shapes match the services they replace: getAllGames / getGameById
// (and the Hangman extras) resolve to `response.data`, while postGame and
// updateGame resolve to the full axios response. Failures reject with the
// normalized error from apiError (see handleApiError).
export function createGameService(gameApi, { hangmanExtras = false } = {}) {
  const service = {
    getAllGames() {
      return axios.get(gameApi).then((res) => res.data).catch(handleApiError);
    },

    getGameById(id) {
      return axios
        .get(`${gameApi}/${id}`)
        .then((res) => res.data)
        .catch(handleApiError);
    },

    postGame(username) {
      const url = hangmanExtras ? `${gameApi}/create/${username}` : gameApi;
      return axios.post(url).catch(handleApiError);
    },
  };

  if (hangmanExtras) {
    // The alphabet endpoint is global, not scoped under the game API.
    service.getCurrentGameAlphabet = (id) =>
      axios
        .get(`/api/v1/alphabet/${id}`)
        .then((response) => response.data)
        .catch(handleApiError);

    service.getUsedLetters = (id) =>
      axios
        .get(`${gameApi}/letters/${id}`)
        .then((response) => response.data)
        .catch(handleApiError);

    service.updateGame = (id, letter) =>
      axios.put(`${gameApi}/${id}?letter=${letter}`).catch(handleApiError);
  }

  return service;
}

export default createGameService;
