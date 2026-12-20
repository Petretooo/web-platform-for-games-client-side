/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useHistory } from "react-router-dom";
import { GAMES } from "../../config/games";
import AuthenticationService from "../../services/AuthenticationService";
import { ROUTES, gameRoute, multiplayerRoute, wordsPageRoute } from "../../constants/routes";
import "../../css/pages/wrapperHangman.css";
import "../../css/pages/hangmanHomePage.css";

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
          <a className="btn btn-lg buttonHangman" href={multiplayerRoute("hangman")}>
            Multi-player
          </a>
          <a className="btn btn-lg buttonHangman" href={ROUTES.RANK}>
            Rank
          </a>
          <a className="btn btn-lg buttonHangman" href={wordsPageRoute(1)}>
            Words
          </a>
          <a className="btn btn-lg buttonHangman" href={ROUTES.ROOT}>
            Back to home
          </a>
        </div>
      </form>
    </div>
  );
};

export default HomeComponent;
