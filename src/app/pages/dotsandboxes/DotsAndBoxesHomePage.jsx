import React from "react";
import AppNavbar from "../../components/AppNavbar";
import { Link } from "react-router-dom";
import { ROUTES, multiplayerRoute } from "../../constants/routes";

import "../../css/games/hangman/wrapperHangman.css";
import "../../css/games/hangman/hangmanHomePage.css";

const DotsAndBoxesHomePage = () => {
  return (
    <div>
      <AppNavbar />
      <form className="html" method="post">
        <div className="cover-container d-flex w-100 h-100 p-3 mx-auto flex-column">
          <h1>Dots and boxes</h1>
          <hr />
          <Link className="btn btn-lg buttonHangman" to={multiplayerRoute("dotsandboxes")}>
            Multi-player
          </Link>
          <Link className="btn btn-lg buttonHangman" to={ROUTES.ROOT}>
            Back to home
          </Link>
        </div>
      </form>
    </div>
  );
};

export default DotsAndBoxesHomePage;
