import React from "react";
import PropTypes from "prop-types";
import { Modal } from "react-bootstrap";
import { Link } from "react-router-dom";

// One result popup for every game and outcome, replacing the nine
// MultiplayerGameWon / Lost / Draw copies. `word` is only shown when
// provided (Hangman reveals the word; the other games do not).
const TITLES = {
  won: "You won!",
  lost: "You lose!",
  draw: "The game is draw!",
};

const ResultPopup = ({ result, show, homePath, word }) => {
  return (
    <>
      <Modal show={show} backdrop="static" keyboard={false}>
        <Modal.Body>
          <div className="text-center" data-gr-c-s-loaded="true">
            <div className="cover-container d-flex w-100 h-30 p-3 mx-auto flex-column">
              <h1>{TITLES[result]}</h1>
              {word && <h4>Word: {word}</h4>}
            </div>
            <Link className="btn btn-lg btn-secondary" to={homePath}>
              Back to menu
            </Link>
          </div>
        </Modal.Body>
      </Modal>
    </>
  );
};

ResultPopup.propTypes = {
  result: PropTypes.oneOf(["won", "lost", "draw"]).isRequired,
  show: PropTypes.bool,
  homePath: PropTypes.string.isRequired,
  word: PropTypes.string,
};

ResultPopup.defaultProps = {
  show: false,
};

export default ResultPopup;
