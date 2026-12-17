import React from "react";
import AppNavbar from "../../components/AppNavbar";
import { useHistory } from "react-router-dom";
import "../../css/slider.css";
import hangman from "../../img/hangman.jpg";
import chess from "../../img/chess.jpg";
import tictactoe from "../../img/tictactoe.jpeg";
import dotsAndBoxes from "../../img/dotAndBoxes.png";

const Home = () => {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const history = useHistory();

  const openHangman = () => {
    if (selectedIndex === 0) {
      history.push("/hangman");
    }
  };

  const openDotsAndBoxes = () => {
    if (selectedIndex === 1) {
      history.push("/dotsandboxes");
    }
  };

  const openTicTacToe = () => {
    if (selectedIndex === 2) {
      history.push("/tictactoe");
    }
  };

  const check = (index) => setSelectedIndex(index);

  return (
    <div>
      <AppNavbar />
      <div className="mt-5">
        <div className="flex flex-wrap sm:-m-4 -mx-4 -mb-10 -mt-4">
          <div className="md:w-2/4 md:mb-0 mb-6 flex flex-col text-center items-center">
            <section
              id="slider"
              className="w-16 h-20 inline-flex items-center justify-center mb-5 flex-shrink-0"
            >
              <input
                type="radio"
                name="slider"
                id="s1"
                checked={selectedIndex === 0}
                onClick={() => check(0)}
              />
              <input
                type="radio"
                name="slider"
                id="s2"
                checked={selectedIndex === 1}
                onClick={() => check(1)}
              />
              <input
                type="radio"
                name="slider"
                id="s3"
                checked={selectedIndex === 2}
                onClick={() => check(2)}
              />
              <label htmlFor="s1" id="slide1">
                <img
                  className="fea"
                  src={hangman}
                  height="100%"
                  width="100%"
                  alt="Hangman game"
                  onClick={openHangman}
                />
              </label>
              <label htmlFor="s2" id="slide2">
                <img
                  className="fea"
                  src={dotsAndBoxes}
                  height="100%"
                  width="100%"
                  alt="Dots and Boxes game"
                  onClick={openDotsAndBoxes}
                />
              </label>
              <label htmlFor="s3" id="slide3">
                <img
                  className="fea"
                  src={tictactoe}
                  height="100%"
                  width="100%"
                  alt="Tic-Tac-Toe game"
                  onClick={openTicTacToe}
                />
              </label>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
export default Home;
