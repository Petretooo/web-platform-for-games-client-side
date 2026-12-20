import React, { useEffect } from "react";
import PropTypes from "prop-types";
import { Button, Modal } from "react-bootstrap";

import "../../css/components/popup.css";

const GameApologizePopup = ({ setShowModal, showApologizeModal, setShowApologizeModal }) => {
  useEffect(() => {
    setShowModal(false);
  }, []);

  const handleCloseApologizeModal = () => {
    setShowApologizeModal(false);
  };

  return (
    <>
      <Modal show={showApologizeModal} backdrop="static" keyboard={false}>
        <Modal.Body>
          <h6>Sorry, you can't join this room, it's full!</h6>
        </Modal.Body>
        <Button className="pop-up-buttons" onClick={handleCloseApologizeModal}>
          Leave
        </Button>
      </Modal>
    </>
  );
};

GameApologizePopup.propTypes = {
  setShowModal: PropTypes.func,
  showApologizeModal: PropTypes.bool,
  setShowApologizeModal: PropTypes.func,
};

GameApologizePopup.defaultProps = {
  showApologizeModal: false,
};

export default GameApologizePopup;
