import { useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { Link, useNavigate } from "react-router-dom";
import { GAMES } from "../../config/games";
import AuthenticationService from "../../services/AuthenticationService";
import { ROUTES, gameRoute, multiplayerRoute, wordsPageRoute } from "../../constants/routes";
import "../../css/games/hangman/wrapperHangman.css";
import "../../css/games/hangman/hangmanHomePage.css";

const HangmanHomePage = () => {
  const [user] = useState(() => AuthenticationService.getCurrentUser());
  const navigate = useNavigate();

  const handleCreateSinglePlayerGame = async () => {
    const createdGame = await GAMES.hangman.gameService.createGame(user.username);
    navigate(gameRoute(createdGame.data));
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
        >
          Single-player
        </button>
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
