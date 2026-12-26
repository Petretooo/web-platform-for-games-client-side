import apiClient from "./apiClient";

// One factory for the three per-game room services (Hangman, Tic-Tac-Toe,
// Dots and Boxes). They differ only in their base path, plus Hangman which
// has extra room-scoped endpoints (letters / alphabet / moves) used by its
// multiplayer game page. Pass { hangmanExtras: true } for Hangman.
//
// Every method keeps the return shape of the service it replaces: most
// resolve to `response.data`, while deleteRoom resolves to the full axios
// response. Failures reject with the normalized error from apiError, via
// apiClient's response interceptor.
export function createGameRoomService(basePath, { hangmanExtras = false } = {}) {
  const service = {
    getRooms() {
      return apiClient.get(basePath).then(({ data }) => data);
    },

    getRoomById(id) {
      return apiClient.get(`${basePath}/${id}`).then(({ data }) => data);
    },

    createRoom(gameRoomName, firstUserId) {
      return apiClient.post(basePath, { gameRoomName, firstUserId }).then(({ data }) => data);
    },

    deleteRoom(id) {
      return apiClient.delete(`${basePath}/${id}`);
    },

    // Hangman passes a username (its room state is per-player); the other
    // games fetch the room by id only.
    getRoomGame(roomId, username) {
      const url = username
        ? `${basePath}/${roomId}/players/${username}/game`
        : `${basePath}/${roomId}/game`;
      return apiClient.get(url).then(({ data }) => data);
    },

    joinRoom(gameRoomId, userId) {
      return apiClient
        .post(`${basePath}/${gameRoomId}/players`, { userId })
        .then(({ data }) => data);
    },

    leaveRoom(gameRoomId, userId) {
      return apiClient
        .delete(`${basePath}/${gameRoomId}/players/${userId}`)
        .then(({ data }) => data);
    },
  };

  if (hangmanExtras) {
    service.getUsedLetters = (roomId, username) =>
      apiClient.get(`${basePath}/${roomId}/players/${username}/moves`).then(({ data }) => data);

    service.submitMove = (roomId, username, letter) =>
      apiClient.post(`${basePath}/${roomId}/players/${username}/moves`, { letter });

    service.getAlphabet = (roomId, username) =>
      apiClient.get(`${basePath}/${roomId}/players/${username}/alphabet`).then(({ data }) => data);
  }

  return service;
}

export default createGameRoomService;
