import { Modal } from "react-bootstrap";

import "../../css/components/popup.css";

/**
 * @param {{
 *   room: object,
 *   user: object,
 *   showModal?: boolean,
 *   setShowModal: (open: boolean) => void,
 *   setShowLobbyPopup: (open: boolean) => void,
 *   setShowApologizeModal: (open: boolean) => void,
 * }} props
 */
const GameRoomJoinPopup = ({
  room,
  user,
  showModal = false,
  setShowModal,
  setShowLobbyPopup,
  setShowApologizeModal,
}) => {
  const closePopup = () => setShowModal(false);

  const resolveJoinTarget = () => {
    if (room.firstUser == null && room.secondUser == null) {
      setShowLobbyPopup(true);
    } else if (
      (room.firstUser == null && room.secondUser != null) ||
      (room.firstUser != null && room.secondUser == null)
    ) {
      setShowLobbyPopup(true);
      setShowModal(false);
    } else if (room.firstUser != null && room.secondUser != null) {
      if (room.firstUser.userId === user.userId || room.secondUser.userId === user.userId) {
        setShowLobbyPopup(true);
      } else {
        setShowApologizeModal(true);
      }
      setShowModal(false);
    }
    closePopup();
  };

  return (
    <>
      <Modal
        className="modal-popup"
        show={showModal}
        onHide={closePopup}
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header className="modal-popup" closeButton>
          <Modal.Title>Room&apos;s name: {room.gameRoomName}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="modal-popup">Do you want to join this room?</Modal.Body>
        <Modal.Footer>
          <button className="pop-up-buttons" onClick={closePopup}>
            Close
          </button>
          <button className="pop-up-buttons" onClick={resolveJoinTarget}>
            Join
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default GameRoomJoinPopup;
