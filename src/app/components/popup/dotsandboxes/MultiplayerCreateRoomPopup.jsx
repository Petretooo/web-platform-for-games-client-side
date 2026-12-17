import React, { useState } from "react";
import PropTypes from "prop-types";
import { Button, Modal } from "react-bootstrap";

import AuthenticationService from "../../../services/AuthenticationService";

import DotsAndBoxesGameRoomService from "../../../services/DotsAndBoxesGameRoomService";

import "../../../css/popup.css";

const MultiplayerCreateRoomPopup = ({
  showCreateRoomPopup,
  setShowCreateRoomPopup,
  gameRooms,
}) => {
  const [gameRoomName, setGameRoomName] = useState("");
  const handleClose = () => setShowCreateRoomPopup(false);

  const createGameRoom = () => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    DotsAndBoxesGameRoomService.postGameRoom(
      gameRoomName,
      fetchedUser.userId
    ).then((res) => {
      gameRooms.push(res);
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
          <Modal.Title>Form for craeting rooms</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <form method="get" onSubmit={() => createGameRoom()}>
            <label for="wordNameImput">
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

MultiplayerCreateRoomPopup.propTypes = {
  showCreateRoomPopup: PropTypes.bool,
  setShowCreateRoomPopup: PropTypes.bool,
  gameRooms: PropTypes.array,
};

MultiplayerCreateRoomPopup.defaultProps = {
  showCreateRoomPopup: false,
};

export default MultiplayerCreateRoomPopup;
