/* eslint-disable no-unused-vars */
import React from "react";
import AppNavbar from "../../components/AppNavbar";
import { ROUTES, multiplayerRoute } from "../../constants/routes";

import "../../css/pages/wrapperHangman.css";
import "../../css/pages/hangmanHomePage.css";

const DotsAndBoxesHomePage = () => {
  return (
    <div>
      <AppNavbar />
      <form className="html" method="post">
        <div className="cover-container d-flex w-100 h-100 p-3 mx-auto flex-column">
          <h1>Dots and boxes</h1>
          <hr />
          <a className="btn btn-lg buttonHangman" href={multiplayerRoute("dotsandboxes")}>
            Multi-player
          </a>
          <a className="btn btn-lg buttonHangman" href={ROUTES.ROOT}>
            Back to home
          </a>
        </div>
      </form>
    </div>
  );
};

export default DotsAndBoxesHomePage;
