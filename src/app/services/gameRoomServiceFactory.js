import axios from "axios";
import { handleApiError } from "./apiError";

// One factory for the three per-game room services (Hangman, Tic-Tac-Toe,
// Dots and Boxes). They differ only in their base path, plus Hangman which
// has extra room-scoped endpoints (letters / alphabet / try) used by its
// multiplayer game page. Pass { hangmanExtras: true } for Hangman.
//
// Every method keeps the return shape of the service it replaces: most
// resolve to `response.data`, while deleteGameRoom / updateGame /
// addSecondPlayer resolve to the full axios response. Failures reject with
// the normalized error from apiError (see handleApiError).
export function createGameRoomService(basePath, { hangmanExtras = false } = {}) {
  const service = {
    getGameRooms() {
      return axios.get(basePath).then((res) => res.data).catch(handleApiError);
    },

    getGameRoomById(id) {
      return axios
        .get(`${basePath}/${id}`)
        .then((res) => res.data)
        .catch(handleApiError);
    },

    postGameRoom(gameRoomName, firstUserId) {
      return axios
        .post(`${basePath}/create`, { gameRoomName, firstUserId })
        .then((res) => res.data)
        .catch(handleApiError);
    },

    deleteGameRoom(id) {
      return axios.delete(`${basePath}/${id}`).catch(handleApiError);
    },

    // Hangman passes a username (its room state is per-player); the other
    // games fetch the room by id only.
    getRoomGame(roomId, username) {
      const url = username
        ? `${basePath}/room/${roomId}/username/${username}`
        : `${basePath}/room/${roomId}`;
      return axios.get(url).then((res) => res.data).catch(handleApiError);
    },

    joinGameRoom(gameRoomId, userId) {
      return axios
        .put(`${basePath}/join`, { gameRoomId, userId })
        .then((res) => res.data)
        .catch(handleApiError);
    },

    leaveGameRoom(gameRoomId, userId) {
      return axios
        .put(`${basePath}/leave`, { gameRoomId, userId })
        .then((res) => res.data)
        .catch(handleApiError);
    },
  };

  if (hangmanExtras) {
    service.getUsedLetters = (roomId, username) =>
      axios
        .get(`${basePath}/room/letters/${roomId}/username/${username}`)
        .then((response) => response.data)
        .catch(handleApiError);

    service.updateGame = (roomId, username, message) =>
      axios
        .put(
          `${basePath}/room/try/${roomId}/username/${username}?letter=${message}`
        )
        .catch(handleApiError);

    service.getCurrentGameAlphabet = (roomId, username) =>
      axios
        .get(`${basePath}/room/alphabet/${roomId}/username/${username}`)
        .then((response) => response.data)
        .catch(handleApiError);

    service.addSecondPlayer = (secondPlayer) =>
      axios.get(`${basePath}/add`, { secondPlayer }).catch(handleApiError);
  }

  return service;
}

export default createGameRoomService;
