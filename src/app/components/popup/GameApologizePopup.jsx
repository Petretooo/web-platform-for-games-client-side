import { Button, Modal } from "react-bootstrap";

import "../../css/components/popup.css";

/**
 * @param {{
 *   showApologizeModal?: boolean,
 *   setShowApologizeModal: (open: boolean) => void,
 * }} props
 */
const GameApologizePopup = ({ showApologizeModal = false, setShowApologizeModal }) => {
  return (
    <>
      <Modal show={showApologizeModal} backdrop="static" keyboard={false}>
        <Modal.Body>
          <h6>Sorry, you can&apos;t join this room, it&apos;s full!</h6>
        </Modal.Body>
        <Button className="pop-up-buttons" onClick={() => setShowApologizeModal(false)}>
          Leave
        </Button>
      </Modal>
    </>
  );
};

export default GameApologizePopup;
