import { useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { Link, useNavigate } from "react-router-dom";
import { GAMES } from "../../config/games";
import AuthenticationService from "../../services/AuthenticationService";
import { errorMessage } from "../../services/apiError";
import ErrorState from "../../components/ErrorState";
import { ROUTES, gameRoute, multiplayerRoute, wordsPageRoute } from "../../constants/routes";
import "../../css/games/hangman/wrapperHangman.css";
import "../../css/games/hangman/hangmanHomePage.css";

const HangmanHomePage = () => {
  const [user] = useState(() => AuthenticationService.getCurrentUser());
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleCreateSinglePlayerGame = async () => {
    setIsCreating(true);
    setError("");
    try {
      const createdGame = await GAMES.hangman.gameService.createGame(user.username);
      navigate(gameRoute(createdGame.data));
    } catch (err) {
      setError(errorMessage(err, "Could not create a single-player game."));
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div>
      <AppNavbar />
      <div className="cover-container d-flex w-100 h-100 p-3 mx-auto flex-column">
        <h1>Hangman game</h1>
        <hr />
        <button
          onClick={handleCreateSinglePlayerGame}
          id="buttonGame"
          className="btn btn-lg btn-secondary"
          type="button"
          disabled={isCreating}
        >
          {isCreating ? "Creating…" : "Single-player"}
        </button>
        {error && <ErrorState message={error} />}
        <Link className="btn btn-lg buttonHangman" to={multiplayerRoute("hangman")}>
          Multi-player
        </Link>
        <Link className="btn btn-lg buttonHangman" to={ROUTES.RANK}>
          Rank
        </Link>
        <Link className="btn btn-lg buttonHangman" to={wordsPageRoute(1)}>
          Words
        </Link>
        <Link className="btn btn-lg buttonHangman" to={ROUTES.ROOT}>
          Back to home
        </Link>
      </div>
    </div>
  );
};

export default HangmanHomePage;
