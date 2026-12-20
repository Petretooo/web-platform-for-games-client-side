import React from "react";
import { Modal } from "react-bootstrap";
import { Link } from "react-router-dom";

const MultiplayerGameLost = ({ word, showGameLostPopup }) => {
  return (
    <>
      <Modal show={showGameLostPopup} backdrop="static" keyboard={false}>
        <Modal.Body>
          <div className="text-center" data-gr-c-s-loaded="true">
            <div className="cover-container d-flex w-100 h-30 p-3 mx-auto flex-column">
              <h1>You lose!</h1>
              <h4>Word: {word}</h4>
            </div>
            <Link className="btn btn-lg btn-secondary" to="/hangman">
              Back to menu
            </Link>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default MultiplayerGameLost;
