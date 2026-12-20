import apiClient from "./apiClient";
import { alphabetApi } from "../constants/api";

// One factory for the three per-game services (Hangman, Tic-Tac-Toe,
// Dots and Boxes). They differ only in their base path, plus Hangman which
// has alphabet / used-letters / update endpoints and creates a game for a
// specific username. Pass { hangmanExtras: true } for Hangman.
//
// Return shapes match the services they replace: getAllGames / getGameById
// (and the Hangman extras) resolve to `response.data`, while postGame and
// updateGame resolve to the full axios response. Failures reject with the
// normalized error from apiError, via apiClient's response interceptor.
export function createGameService(gameApi, { hangmanExtras = false } = {}) {
  const service = {
    getAllGames() {
      return apiClient.get(gameApi).then((res) => res.data);
    },

    getGameById(id) {
      return apiClient.get(`${gameApi}/${id}`).then((res) => res.data);
    },

    postGame(username) {
      const url = hangmanExtras ? `${gameApi}/create/${username}` : gameApi;
      return apiClient.post(url);
    },
  };

  if (hangmanExtras) {
    // The alphabet endpoint is global, not scoped under the game API.
    service.getCurrentGameAlphabet = (id) =>
      apiClient.get(alphabetApi(id)).then((response) => response.data);

    service.getUsedLetters = (id) =>
      apiClient.get(`${gameApi}/letters/${id}`).then((response) => response.data);

    service.updateGame = (id, letter) => apiClient.put(`${gameApi}/${id}?letter=${letter}`);
  }

  return service;
}

export default createGameService;
