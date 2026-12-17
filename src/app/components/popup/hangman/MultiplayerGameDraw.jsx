import React from "react";
import { Modal } from "react-bootstrap";

const MultiplayerGameDraw = ({ word, showGameDrawPopup }) => {
  return (
    <>
      <Modal show={showGameDrawPopup} backdrop="static" keyboard={false}>
        <Modal.Body>
          <div className="text-center" data-gr-c-s-loaded="true">
            <form method="post" action="/win">
              <div className="cover-container d-flex w-100 h-30 p-3 mx-auto flex-column">
                <h1>The game is draw!</h1>
                <h4>Word: {word}</h4>
              </div>
            </form>
            <a className="btn btn-lg btn-secondary" href="/hangman">
              Back to menu
            </a>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default MultiplayerGameDraw;
