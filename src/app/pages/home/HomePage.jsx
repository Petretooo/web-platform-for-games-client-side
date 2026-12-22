import { useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useNavigate } from "react-router-dom";
import "../../css/pages/slider.css";
import { gameHomeRoute } from "../../constants/routes";
import { STORAGE_KEYS } from "../../constants/storageKeys";
import { getItem, setItem } from "../../utils/storage";
import hangman from "../../img/hangman.jpg";
import tictactoe from "../../img/tictactoe.jpeg";
import dotsAndBoxes from "../../img/dotAndBoxes.png";

const GAME_CARDS = [
  { route: gameHomeRoute("hangman"), image: hangman, alt: "Hangman game" },
  { route: gameHomeRoute("dotsandboxes"), image: dotsAndBoxes, alt: "Dots and Boxes game" },
  { route: gameHomeRoute("tictactoe"), image: tictactoe, alt: "Tic-Tac-Toe game" },
];

const HomePage = () => {
  // Remember the selected card across navigation (e.g. going back from a
  // game page) so the carousel does not always reset to Hangman.
  const [selectedIndex, setSelectedIndex] = useState(() => {
    const saved = parseInt(getItem(STORAGE_KEYS.HOME_SELECTED_GAME), 10);
    return [0, 1, 2].includes(saved) ? saved : 0;
  });
  const navigate = useNavigate();

  const selectCard = (index) => {
    setSelectedIndex(index);
    // Storage unavailable (private mode etc.) - selection still works in-memory.
    setItem(STORAGE_KEYS.HOME_SELECTED_GAME, String(index));
  };

  // First click on a card slides it to the center; clicking the centered
  // card again navigates to its game page.
  const handleCardClick = (index) => {
    if (selectedIndex === index) {
      navigate(GAME_CARDS[index].route);
    } else {
      selectCard(index);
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
          <section id="slider" className="mb-5">
            {GAME_CARDS.map((card, index) => (
              <input
                key={card.alt}
                type="radio"
                name="slider"
                id={`s${index + 1}`}
                checked={selectedIndex === index}
                onChange={() => selectCard(index)}
              />
            ))}
            {GAME_CARDS.map((card, index) => (
              <label
                key={card.alt}
                htmlFor={`s${index + 1}`}
                id={`slide${index + 1}`}
                onClick={() => handleCardClick(index)}
              >
                <img className="fea" src={card.image} height="100%" width="100%" alt={card.alt} />
              </label>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
