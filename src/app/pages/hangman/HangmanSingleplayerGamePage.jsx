/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect } from "react";
import AppNavbar from "../../components/AppNavbar";
import HangmanGameService from "../../services/HangmanGameService";
import GameStatsService from "../../services/GameStatsService";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import MultiplayerGameLost from "../../components/popup/hangman/MultiplayerGameLost";
import MultiplayerGameWon from "../../components/popup/hangman/MultiplayerGameWon";
import hangmanOne from "../../img/hangmanOne.png";
import hangmanTwo from "../../img/hangmanTwo.png";
import hangmanThree from "../../img/hangmanThree.png";
import hangmanFour from "../../img/hangmanFour.png";
import hangmanFive from "../../img/hangmanFive.png";
import hangmanSix from "../../img/hangmanSix.png";
import "../../css/wrapperHangman.css";
import "../../css/gamePage.css";

const HangmanSingleplayerGamePage = () => {
  const [imageHangman, setImageHangman] = useState(hangmanOne);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [game, setGame] = useState({});
  const [usedLetters, setUsedLetters] = useState([]);
  const [currentLetters, setCurrentLetters] = useState([]);
  const params = useParams();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    checkImage();
    if (game.tries <= 0) {
      setLoserPopup(true);
    }
    if (game.currentWord !== undefined && game.hiddenWord !== undefined) {
      if (game.currentWord === game.hiddenWord) {
        setWinnerPopup(true);
      }
    }
  }, [usedLetters, currentLetters, game]);

  const fetchData = () => {
    const gameId = params.gameId;
    HangmanGameService.getGameById(gameId).then((game) => {
      setGame(game);
      GameStatsService.getGameStatsId(game.id).then((gameStats) => {
        checkStats(gameStats.gameResult);
      });
    });

    HangmanGameService.getCurrentGameAlphabet(params.gameId).then(
      (currentLetters) => setCurrentLetters(currentLetters)
    );

    HangmanGameService.getUsedLetters(params.gameId).then((usedLetters) =>
      setUsedLetters(usedLetters)
    );
  };

  const checkImage = () => {
    if (game.numberTries == 4) {
      setImageHangman(hangmanTwo);
    } else if (game.numberTries == 3) {
      setImageHangman(hangmanThree);
    } else if (game.numberTries == 2) {
      setImageHangman(hangmanFour);
    } else if (game.numberTries == 1) {
      setImageHangman(hangmanFive);
    } else if (game.numberTries == 0) {
      setImageHangman(hangmanSix);
    }
  };

  const checkStats = (gameResult) => {
    switch (gameResult) {
      case "WON":
        setWinnerPopup(true);
        break;
      case "LOST":
        setLoserPopup(true);
        break;
      default:
        console.log("Game stats not found!");
    }
  };

  const updateGame = (letter) => {
    HangmanGameService.updateGame(params.gameId, letter).then(() =>
      fetchData()
    );
  };

  return (
    <div>
      <AppNavbar />
      <form method="post">
        <Container>
          <Row>
            <Col>
              {usedLetters && (
                <Row className="rowLetters">
                  <h3 className="usedLetters">Used letters: {usedLetters}</h3>
                  <h3>Number tries remaining: {game.numberTries}</h3>
                </Row>
              )}

              <Row className="rowAlphabet">
                <div>
                  {currentLetters.map((e) => (
                    <button
                      onClick={() => updateGame(e)}
                      key={e}
                      className="alphabet-buttons"
                      type="button"
                    >
                      {e}
                    </button>
                  ))}
                </div>
              </Row>
            </Col>
            {game.hiddenWord && (
              <Col>
                <Row className="rowWord">
                  <h2 id="titleId" align="center">
                    Hangman Game
                  </h2>
                  <h3 className="hiddenWord" align="center">
                    {game.hiddenWord.split("").join(" ")}
                  </h3>
                </Row>
                <Row className="rowImage">
                  <img
                    className="imageGameRow"
                    src={imageHangman}
                    alt="hangman"
                  />
                </Row>
              </Col>
            )}
          </Row>
        </Container>
      </form>
      {loserPopup && (
        <MultiplayerGameLost
          word={game.currentWord}
          showGameLostPopup={loserPopup}
        />
      )}
      {winnerPopup && (
        <MultiplayerGameWon
          word={game.currentWord}
          showGameWinnerPopup={winnerPopup}
        />
      )}
    </div>
  );
};

export default HangmanSingleplayerGamePage;
