import { Modal } from "react-bootstrap";
import { Link } from "react-router-dom";

// One result popup for every game and outcome, replacing the nine
// MultiplayerGameWon / Lost / Draw copies. `word` is only shown when
// provided (Hangman reveals the word; the other games do not).
const RESULT_TITLES = {
  won: "You won!",
  lost: "You lose!",
  draw: "The game is draw!",
};

/**
 * @param {{
 *   result: "won" | "lost" | "draw",
 *   show?: boolean,
 *   homePath: string,
 *   word?: string,
 * }} props
 */
const ResultPopup = ({ result, show = false, homePath, word }) => {
  return (
    <>
      <Modal show={show} backdrop="static" keyboard={false}>
        <Modal.Body>
          <div className="text-center">
            <div className="cover-container d-flex w-100 h-30 p-3 mx-auto flex-column align-items-center">
              <h1>{RESULT_TITLES[result]}</h1>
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

export default ResultPopup;
