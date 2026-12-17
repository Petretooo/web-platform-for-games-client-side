import React, { useState } from "react";
import PropTypes from "prop-types";
import { Button, Modal } from "react-bootstrap";

import "../../css/popup.css";

const GameRoomJoinPopup = ({
  room,
  setRoom,
  user,
  showModal,
  setShowModal,
  setShowLobbyPopup,
  setShowApoligizeModel,
}) => {
  const handleClose = () => setShowModal(false);

  const join = () => {
    checkWhichModalToOpen();
  };

  const checkWhichModalToOpen = () => {
    if (room.firstUser == null && room.secondUser == null) {
      console.log("1");
      console.log(room);
      setShowLobbyPopup(true);
    } else if (
      (room.firstUser == null && room.secondUser != null) ||
      (room.firstUser != null && room.secondUser == null)
    ) {
      console.log("2");
      setShowLobbyPopup(true);
      setShowModal(false);
    } else if (room.firstUser != null && room.secondUser != null) {
      if (
        room.firstUser.userId === user.userId ||
        room.secondUser.userId === user.userId
      ) {
        setShowLobbyPopup(true);
      } else {
        setShowApoligizeModel(true);
      }
      setShowModal(false);
    }
    handleClose();
  };

  return (
    <>
      <Modal
        className="modal-popup"
        show={showModal}
        onHide={handleClose}
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header className="modal-popup" closeButton>
          <Modal.Title>Room's name: {room.gameRoomName}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-popup">
          Do you want to join this room?
        </Modal.Body>
        <Modal.Footer>
          <button className="pop-up-buttons" onClick={handleClose}>
            Close
          </button>
          <button className="pop-up-buttons" onClick={() => join()}>
            Join
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

GameRoomJoinPopup.propTypes = {
  room: PropTypes.object,
  setRoom: PropTypes.func,
  user: PropTypes.object,
  showModal: PropTypes.bool,
  setShowModal: PropTypes.func,
  setShowWaitingModal: PropTypes.func,
  setShowApoligizeModel: PropTypes.func,
};

GameRoomJoinPopup.defaultProps = {
  showModal: false,
};

export default GameRoomJoinPopup;
