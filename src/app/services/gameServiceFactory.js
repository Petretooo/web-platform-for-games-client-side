import apiClient from "./apiClient";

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
      return hangmanExtras ? apiClient.post(gameApi, { username }) : apiClient.post(gameApi);
    },
  };

  if (hangmanExtras) {
    service.getCurrentGameAlphabet = (id) =>
      apiClient.get(`${gameApi}/${id}/alphabet`).then((response) => response.data);

    service.getUsedLetters = (id) =>
      apiClient.get(`${gameApi}/${id}/moves`).then((response) => response.data);

    service.updateGame = (id, letter) => apiClient.post(`${gameApi}/${id}/moves`, { letter });
  }

  return service;
}

export default createGameService;
