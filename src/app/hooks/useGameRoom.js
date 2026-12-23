import { useCallback, useEffect, useState } from "react";
import AuthenticationService from "../services/AuthenticationService";
import { errorMessage } from "../services/apiError";

// Shared state for the multiplayer room-list page, used by the single
// MultiplayerRoomPage for every game. Loads the current user and the
// game's rooms, and tracks which popups are open.
export function useGameRoom(game) {
  const [user] = useState(() => AuthenticationService.getCurrentUser());
  const [gameRooms, setGameRooms] = useState([]);
  const [gameRoom, setGameRoom] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showLobbyPopup, setShowLobbyPopup] = useState(false);
  const [showCreateRoomPopup, setShowCreateRoomPopup] = useState(false);
  const [showApologizeModal, setShowApologizeModal] = useState(false);
  const [isLoadingRooms, setIsLoadingRooms] = useState(true);
  const [roomsError, setRoomsError] = useState("");

  const loadRooms = useCallback(async () => {
    setIsLoadingRooms(true);
    setRoomsError("");
    try {
      setGameRooms(await game.roomService.getRooms());
    } catch (err) {
      setRoomsError(errorMessage(err, "Could not load the game rooms."));
    } finally {
      setIsLoadingRooms(false);
    }
  }, [game]);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const selectRoom = (room) => {
    setGameRoom(room);
    setShowModal(true);
  };

  const openCreateRoomPopup = () => {
    setShowCreateRoomPopup(true);
  };

  // Append a freshly created room without mutating the previous array.
  const appendRoom = (room) => {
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
    selectRoom,
    openCreateRoomPopup,
    appendRoom,
    isLoadingRooms,
    roomsError,
    reloadRooms: loadRooms,
  };
}

export default useGameRoom;
