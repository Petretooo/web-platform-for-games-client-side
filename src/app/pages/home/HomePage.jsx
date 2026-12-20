import React from "react";
import AppNavbar from "../../components/AppNavbar";
import { useHistory } from "react-router-dom";
import "../../css/pages/slider.css";
import { gameHomeRoute } from "../../constants/routes";
import { STORAGE_KEYS } from "../../constants/storageKeys";
import { getItem, setItem } from "../../utils/storage";
import hangman from "../../img/hangman.jpg";
import chess from "../../img/chess.jpg";
import tictactoe from "../../img/tictactoe.jpeg";
import dotsAndBoxes from "../../img/dotAndBoxes.png";

const Home = () => {
  // Remember the selected card across navigation (e.g. going back from a
  // game page) so the carousel does not always reset to Hangman.
  const [selectedIndex, setSelectedIndex] = React.useState(() => {
    try {
      const saved = parseInt(getItem(STORAGE_KEYS.HOME_SELECTED_GAME), 10);
      return [0, 1, 2].includes(saved) ? saved : 0;
    } catch {
      return 0;
    }
  });
  const history = useHistory();

  const routes = [
    gameHomeRoute("hangman"),
    gameHomeRoute("dotsandboxes"),
    gameHomeRoute("tictactoe"),
  ];

  // First click on a card slides it to the center; clicking the centered
  // card again navigates to its game page.
  const handleCardClick = (index) => {
    if (selectedIndex === index) {
      history.push(routes[index]);
    } else {
      check(index);
    }
  };

  const check = (index) => {
    setSelectedIndex(index);
    try {
      setItem(STORAGE_KEYS.HOME_SELECTED_GAME, String(index));
    } catch {
      // Storage unavailable (private mode etc.) - selection still works in-memory.
    }
  };

  return (
    <div>
      <AppNavbar />
      <div
        className="mt-5"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "calc(100vh - 120px)",
        }}
      >
        <div>
          <section
            id="slider"
            className="w-16 h-20 inline-flex items-center justify-center mb-5 flex-shrink-0"
          >
            <input
              type="radio"
              name="slider"
              id="s1"
              checked={selectedIndex === 0}
              onChange={() => check(0)}
            />
            <input
              type="radio"
              name="slider"
              id="s2"
              checked={selectedIndex === 1}
              onChange={() => check(1)}
            />
            <input
              type="radio"
              name="slider"
              id="s3"
              checked={selectedIndex === 2}
              onChange={() => check(2)}
            />
            <label htmlFor="s1" id="slide1" onClick={() => handleCardClick(0)}>
              <img className="fea" src={hangman} height="100%" width="100%" alt="Hangman game" />
            </label>
            <label htmlFor="s2" id="slide2" onClick={() => handleCardClick(1)}>
              <img
                className="fea"
                src={dotsAndBoxes}
                height="100%"
                width="100%"
                alt="Dots and Boxes game"
              />
            </label>
            <label htmlFor="s3" id="slide3" onClick={() => handleCardClick(2)}>
              <img
                className="fea"
                src={tictactoe}
                height="100%"
                width="100%"
                alt="Tic-Tac-Toe game"
              />
            </label>
          </section>
        </div>
      </div>
    </div>
  );
};
export default Home;
