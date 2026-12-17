import axios from "axios";

const getAllGamesRoomsApi = "/api/v1/multiplayer/hangman";
const getGameRoomByIdApi = "/api/v1/multiplayer/hangman/";
const postGameRoomApi = "/api/v1/multiplayer/hangman/create";
const joinGameRoomApi = "/api/v1/multiplayer/hangman/join";
const leaveGameRoomApi = "/api/v1/multiplayer/hangman/leave";
const addSecondPlayerApi = "/api/v1/multiplayer/hangman/add";
const deleteGameRoomApi = "/api/v1/multiplayer/hangman/";

class HangmanGameRoomService {
  async getGameRoomsHangman() {
    return await axios.get(getAllGamesRoomsApi).then((res) => res.data);
  }

  async getGameRoomById(id) {
    return await axios.get(getGameRoomByIdApi + id).then((res) => res.data);
  }

  async postGameRoom(gameRoomName, firstUserId) {
    return await axios
      .post(postGameRoomApi, {
        gameRoomName,
        firstUserId,
      })
      .then((res) => res.data);
  }

  async deleteGameRoom(id) {
    return await axios.delete(deleteGameRoomApi + id);
  }

  async getRoomGame(roomId, username) {
    console.log(roomId);
    return await axios
      .get(`/api/v1/multiplayer/hangman/room/${roomId}/username/${username}`)
      .then((res) => res.data);
  }

  async getUsedLetters(roomId, username) {
    return await axios
      .get(
        `/api/v1/multiplayer/hangman/room/letters/${roomId}/username/${username}`
      )
      .then((response) => response.data);
  }

  async updateGame(roomId, username, message) {
    return await axios.put(
      `/api/v1/multiplayer/hangman/room/try/${roomId}/username/${username}?letter=${message}`
    );
  }

  async getCurrentGameAlphabet(roomId, username) {
    return await axios
      .get(
        `/api/v1/multiplayer/hangman/room/alphabet/${roomId}/username/${username}`
      )
      .then((response) => response.data);
  }

  async joinGameRoom(gameRoomId, userId) {
    return await axios
      .put(joinGameRoomApi, {
        gameRoomId,
        userId,
      })
      .then((res) => res.data);
  }

  async leaveGameRoom(gameRoomId, userId) {
    return await axios
      .put(leaveGameRoomApi, {
        gameRoomId,
        userId,
      })
      .then((res) => res.data);
  }

  async addSecondPlayer(secondPlayer) {
    return await axios.get(addSecondPlayerApi, { secondPlayer });
  }
}

export default new HangmanGameRoomService();
