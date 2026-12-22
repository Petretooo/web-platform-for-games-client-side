import { useId, useState } from "react";
import { Modal } from "react-bootstrap";
import AuthenticationService from "../../services/AuthenticationService";
import "../../css/components/popup.css";

// One create-room popup for every game, driven by the per-game config
// entry (see config/games.js). The created room is reported through
// onRoomCreated so the caller can append it to its room list.
/**
 * @param {{
 *   game: object,
 *   showCreateRoomPopup?: boolean,
 *   setShowCreateRoomPopup: (open: boolean) => void,
 *   onRoomCreated?: (room: object) => void,
 * }} props
 */
const CreateRoomPopup = ({ game, showCreateRoomPopup = false, setShowCreateRoomPopup, onRoomCreated }) => {
  const [gameRoomName, setGameRoomName] = useState("");
  const roomNameId = useId();

  const closePopup = () => setShowCreateRoomPopup(false);

  const handleCreateRoom = async (event) => {
    event.preventDefault();
    const currentUser = AuthenticationService.getCurrentUser();
    const createdRoom = await game.roomService.createRoom(gameRoomName, currentUser.userId);
    if (onRoomCreated) {
      onRoomCreated(createdRoom);
    }
  };

  return (
    <>
      <Modal show={showCreateRoomPopup} onHide={closePopup} backdrop="static" keyboard={false}>
        <Modal.Header closeButton>
          <Modal.Title>Create room</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleCreateRoom}>
            <label htmlFor={roomNameId}>
              Enter room name:
              <input
                value={gameRoomName}
                onChange={(event) => setGameRoomName(event.target.value)}
                type="text"
                id={roomNameId}
                name="gameRoomName"
              />
            </label>
            <button className="pop-up-buttons" type="submit">
              Create room
            </button>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <button className="pop-up-buttons" onClick={closePopup}>
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default CreateRoomPopup;
