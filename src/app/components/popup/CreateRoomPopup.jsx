import React, { useState } from "react";
import PropTypes from "prop-types";
import { Modal } from "react-bootstrap";
import AuthenticationService from "../../services/AuthenticationService";
import "../../css/popup.css";

// One create-room popup for every game, driven by the per-game config
// entry (see config/games.js). The created room is reported through
// onRoomCreated so the caller can append it to its room list.
const CreateRoomPopup = ({
  game,
  showCreateRoomPopup,
  setShowCreateRoomPopup,
  onRoomCreated,
}) => {
  const [gameRoomName, setGameRoomName] = useState("");
  const handleClose = () => setShowCreateRoomPopup(false);

  const createGameRoom = (event) => {
    event.preventDefault();
    const fetchedUser = AuthenticationService.getCurrentUser();
    game.roomService
      .postGameRoom(gameRoomName, fetchedUser.userId)
      .then((res) => {
        if (onRoomCreated) {
          onRoomCreated(res);
        }
      });
  };

  return (
    <>
      <Modal
        show={showCreateRoomPopup}
        onHide={handleClose}
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header closeButton>
          <Modal.Title>Create room</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form method="get" onSubmit={createGameRoom}>
            <label htmlFor="wordNameInput">
              Enter room name:
              <input
                value={gameRoomName}
                onChange={(event) => setGameRoomName(event.target.value)}
                type="text"
                id="wordNameInput"
                name="wordName"
              />
            </label>
            <button className="pop-up-buttons" type="submit">
              Create room
            </button>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <button className="pop-up-buttons" onClick={handleClose}>
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

CreateRoomPopup.propTypes = {
  game: PropTypes.object.isRequired,
  showCreateRoomPopup: PropTypes.bool,
  setShowCreateRoomPopup: PropTypes.func,
  onRoomCreated: PropTypes.func,
};

CreateRoomPopup.defaultProps = {
  showCreateRoomPopup: false,
};

export default CreateRoomPopup;
