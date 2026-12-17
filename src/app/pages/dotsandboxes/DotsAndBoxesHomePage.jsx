/* eslint-disable no-unused-vars */
import React from "react";
import AppNavbar from "../../components/AppNavbar";

import "bootstrap/dist/css/bootstrap.css";
import "../../css/wrapperHangman.css";
import "../../css/hangmanHomePage.css";

const DotsAndBoxesHomePage = () => {
  return (
    <div>
      <AppNavbar />
      <form className="html" method="post">
        <div className="cover-container d-flex w-100 h-100 p-3 mx-auto flex-column">
          <h1>Dots and boxes</h1>
          <hr />
          <a
            className="btn btn-lg buttonHangman"
            href="/dotsandboxes/multiplayer"
          >
            Multi-player
          </a>
          <a className="btn btn-lg buttonHangman" href="/">
            Back to home
          </a>
        </div>
      </form>
    </div>
  );
};

export default DotsAndBoxesHomePage;
