import { useEffect, useState } from "react";
import AuthenticationService from "../services/AuthenticationService";

// Shared state for the multiplayer room-list page, used by the single
// MultiplayerRoomPage for every game. Loads the current user and the
// game's rooms, and tracks which popups are open.
export function useGameRoom(game) {
  const [user, setUser] = useState({});
  const [gameRooms, setGameRooms] = useState([]);
  const [gameRoom, setGameRoom] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showLobbyPopup, setShowLobbyPopup] = useState(false);
  const [showCreateRoomPopup, setShowCreateRoomPopup] = useState(false);
  const [showApologizeModal, setShowApologizeModal] = useState(false);

  useEffect(() => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    setUser(fetchedUser);
    game.roomService.getGameRooms().then((res) => setGameRooms(res));
  }, [game]);

  const joinUser = (room) => {
    setGameRoom(room);
    setShowModal(true);
  };

  const createGameRoom = () => {
    setShowCreateRoomPopup(true);
  };

  // Append a freshly created room without mutating the previous array.
  const addGameRoom = (room) => {
    setGameRooms((prev) => [...prev, room]);
  };

  return {
    user,
    gameRooms,
    gameRoom,
    setGameRoom,
    showModal,
    setShowModal,
    showLobbyPopup,
    setShowLobbyPopup,
    showCreateRoomPopup,
    setShowCreateRoomPopup,
    showApologizeModal,
    setShowApologizeModal,
    joinUser,
    createGameRoom,
    addGameRoom,
  };
}

export default useGameRoom;
