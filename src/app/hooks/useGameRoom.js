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

  // Re-fetch the room from the server before deciding anything about it:
  // the list entry may be stale (another player may have joined since the
  // list loaded), and the join popup must judge occupancy on authoritative
  // state (FE-05).
  const selectRoom = async (room) => {
    setRoomsError("");
    try {
      const freshRoom = await game.roomService.getRoomById(room.gameRoomId);
      setGameRoom(freshRoom);
      setShowModal(true);
    } catch (err) {
      setRoomsError(errorMessage(err, "Could not load the room."));
    }
  };

  const openCreateRoomPopup = () => {
    setShowCreateRoomPopup(true);
  };

  // The room list is authoritative server state: after a room is created
  // or left, reload it instead of patching local state with a possibly
  // different representation of the room (FE-05).
  const refreshRooms = loadRooms;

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
    refreshRooms,
    isLoadingRooms,
    roomsError,
    reloadRooms: loadRooms,
  };
}

export default useGameRoom;
