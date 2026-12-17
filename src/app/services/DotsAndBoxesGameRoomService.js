import axios from "axios";

const getAllGamesRoomsApi = "/api/v1/multiplayer/dotsandboxes";
const getGameRoomByIdApi = "/api/v1/multiplayer/dotsandboxes/";
const postGameRoomApi = "/api/v1/multiplayer/dotsandboxes/create";
const joinGameRoomApi = "/api/v1/multiplayer/dotsandboxes/join";
const leaveGameRoomApi = "/api/v1/multiplayer/dotsandboxes/leave";
const deleteGameRoomApi = "/api/v1/multiplayer/dotsandboxes/";

class DotsAndBoxesGameRoomService {
  async getGameRoomsDotsAndBoxes() {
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

  async getRoomGame(roomId) {
    console.log(roomId);
    return await axios
      .get(`/api/v1/multiplayer/dotsandboxes/room/${roomId}`)
      .then((res) => res.data);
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
}

export default new DotsAndBoxesGameRoomService();
