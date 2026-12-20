import React, { useState, useEffect } from "react";
import AppNavbar from "../../components/AppNavbar";
import { Link, useHistory } from "react-router-dom";
import { GAMES } from "../../config/games";
import AuthenticationService from "../../services/AuthenticationService";
import { ROUTES, gameRoute, multiplayerRoute, wordsPageRoute } from "../../constants/routes";
import "../../css/games/hangman/wrapperHangman.css";
import "../../css/games/hangman/hangmanHomePage.css";

const HomeComponent = () => {
  const [user, setUser] = useState({});
  const history = useHistory();

  useEffect(() => {
    const user = AuthenticationService.getCurrentUser();
    setUser(user);
  }, []);

  const createSinglePlayerGame = () => {
    GAMES.hangman.gameService
      .postGame(user.username)
      .then((rest) => rest.data)
      .then((rest) => history.push(gameRoute(rest)));
  };

  return (
    <div>
      <AppNavbar />
      <form className="html" method="post">
        <div className="cover-container d-flex w-100 h-100 p-3 mx-auto flex-column">
          <h1>Hangman game</h1>
          <hr />
          <button
            onClick={() => createSinglePlayerGame()}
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
      </form>
    </div>
  );
};

export default HomeComponent;
