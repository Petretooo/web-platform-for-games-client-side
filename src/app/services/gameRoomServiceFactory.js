import apiClient from "./apiClient";

// One factory for the three per-game room services (Hangman, Tic-Tac-Toe,
// Dots and Boxes). They differ only in their base path, plus Hangman which
// has extra room-scoped endpoints (letters / alphabet / try) used by its
// multiplayer game page. Pass { hangmanExtras: true } for Hangman.
//
// Every method keeps the return shape of the service it replaces: most
// resolve to `response.data`, while deleteGameRoom resolves to the full
// axios response. Failures reject with the normalized error from apiError,
// via apiClient's response interceptor.
export function createGameRoomService(basePath, { hangmanExtras = false } = {}) {
  const service = {
    getGameRooms() {
      return apiClient.get(basePath).then((res) => res.data);
    },

    getGameRoomById(id) {
      return apiClient.get(`${basePath}/${id}`).then((res) => res.data);
    },

    postGameRoom(gameRoomName, firstUserId) {
      return apiClient
        .post(basePath, { gameRoomName, firstUserId })
        .then((res) => res.data);
    },

    deleteGameRoom(id) {
      return apiClient.delete(`${basePath}/${id}`);
    },

    // Hangman passes a username (its room state is per-player); the other
    // games fetch the room by id only.
    getRoomGame(roomId, username) {
      const url = username
        ? `${basePath}/${roomId}/players/${username}/game`
        : `${basePath}/${roomId}/game`;
      return apiClient.get(url).then((res) => res.data);
    },

    joinGameRoom(gameRoomId, userId) {
      return apiClient.post(`${basePath}/${gameRoomId}/players`, { userId }).then((res) => res.data);
    },

    leaveGameRoom(gameRoomId, userId) {
      return apiClient.delete(`${basePath}/${gameRoomId}/players/${userId}`).then((res) => res.data);
    },
  };

  if (hangmanExtras) {
    service.getUsedLetters = (roomId, username) =>
      apiClient
        .get(`${basePath}/${roomId}/players/${username}/moves`)
        .then((response) => response.data);

    service.updateGame = (roomId, username, message) =>
      apiClient.post(`${basePath}/${roomId}/players/${username}/moves`, { letter: message });

    service.getCurrentGameAlphabet = (roomId, username) =>
      apiClient
        .get(`${basePath}/${roomId}/players/${username}/alphabet`)
        .then((response) => response.data);
  }

  return service;
}

export default createGameRoomService;
