import React from "react";
import { Modal } from "react-bootstrap";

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
            <a className="btn btn-lg btn-secondary" href="/hangman">
              Back to menu
            </a>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default MultiplayerGameLost;
