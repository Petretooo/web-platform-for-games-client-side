import apiClient from "./apiClient";

// One factory for the three per-game services (Hangman, Tic-Tac-Toe,
// Dots and Boxes). They differ only in their base path, plus Hangman which
// has alphabet / used-letters / move endpoints and creates a game for a
// specific username. Pass { hangmanExtras: true } for Hangman.
//
// Return shapes match the services they replace: getGames / getGameById
// (and the Hangman extras) resolve to `response.data`, while createGame
// and submitMove resolve to the full axios response. Failures reject with
// the normalized error from apiError, via apiClient's response interceptor.
export function createGameService(gameApi, { hangmanExtras = false } = {}) {
  const service = {
    getGames() {
      return apiClient.get(gameApi).then(({ data }) => data);
    },

    getGameById(id) {
      return apiClient.get(`${gameApi}/${id}`).then(({ data }) => data);
    },

    createGame(username) {
      return hangmanExtras ? apiClient.post(gameApi, { username }) : apiClient.post(gameApi);
    },
  };

  if (hangmanExtras) {
    service.getAlphabet = (id) =>
      apiClient.get(`${gameApi}/${id}/alphabet`).then(({ data }) => data);

    service.getUsedLetters = (id) =>
      apiClient.get(`${gameApi}/${id}/moves`).then(({ data }) => data);

    service.submitMove = (id, letter) => apiClient.post(`${gameApi}/${id}/moves`, { letter });
  }

  return service;
}

export default createGameService;
