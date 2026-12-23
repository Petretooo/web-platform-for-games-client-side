import { Modal } from "react-bootstrap";
import { roomOccupancy } from "../../utils/roomPlayers";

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
    // The room was re-fetched authoritatively by useGameRoom.selectRoom,
    // so occupancy is judged on fresh state. Player slots are objects for
    // hangman and id strings for the other games - roomOccupancy handles
    // both (FE-05).
    const occupancy = roomOccupancy(room);
    if (occupancy.isEmpty || !occupancy.isFull) {
      setShowLobbyPopup(true);
    } else if (occupancy.isMember(user.userId)) {
      setShowLobbyPopup(true);
    } else {
      setShowApologizeModal(true);
    }
    setShowModal(false);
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
