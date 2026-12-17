/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useHistory } from "react-router-dom";
import HangmanGameService from "../../services/HangmanGameService";
import AuthenticationService from "../../services/AuthenticationService";
import "bootstrap/dist/css/bootstrap.css";
import "../../css/wrapperHangman.css";
import "../../css/hangmanHomePage.css";

const HomeComponent = () => {
  const [user, setUser] = useState({});
  const history = useHistory();

  useEffect(() => {
    const user = AuthenticationService.getCurrentUser();
    setUser(user);
  }, []);

  const createSinglePlayerGame = () => {
    HangmanGameService.postGame(user.username)
      .then((rest) => rest.data)
      .then((rest) => history.push(`/games/${rest}`));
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
          <a className="btn btn-lg buttonHangman" href="/hangman/multiplayer">
            Multi-player
          </a>
          <a className="btn btn-lg buttonHangman" href="/rank">
            Rank
          </a>
          <a className="btn btn-lg buttonHangman" href="/words?page=1">
            Words
          </a>
          <a className="btn btn-lg buttonHangman" href="/">
            Back to home
          </a>
        </div>
      </form>
    </div>
  );
};

export default HomeComponent;
