import React, { useCallback, useRef, useState, useEffect } from "react";
import AppNavbar from "../../components/AppNavbar";
import { GAMES } from "../../config/games";
import GameStatsService from "../../services/GameStatsService";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import ResultPopup from "../../components/popup/ResultPopup";
import hangmanOne from "../../img/hangmanOne.png";
import hangmanTwo from "../../img/hangmanTwo.png";
import hangmanThree from "../../img/hangmanThree.png";
import hangmanFour from "../../img/hangmanFour.png";
import hangmanFive from "../../img/hangmanFive.png";
import hangmanSix from "../../img/hangmanSix.png";
import "../../css/games/hangman/wrapperHangman.css";
import "../../css/games/hangman/gamePage.css";

const HangmanSingleplayerGamePage = () => {
  const [imageHangman, setImageHangman] = useState(hangmanOne);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [game, setGame] = useState({});
  const [usedLetters, setUsedLetters] = useState([]);
  const [currentLetters, setCurrentLetters] = useState([]);
  const [isGuessing, setIsGuessing] = useState(false);
  const guessInFlightRef = useRef(false);
  const snapshotGenerationRef = useRef(0);
  const params = useParams();

  const checkImage = useCallback(() => {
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
  }, [game]);

  const checkStats = useCallback((gameResult) => {
    switch (gameResult) {
      case "WON":
        setWinnerPopup(true);
        break;
      case "LOST":
        setLoserPopup(true);
        break;
      default:
    }
  }, []);

  // FE-06: one canonical snapshot. Game, alphabet and used letters are read
  // together and applied together, so the UI never mixes versions; a fetch
  // superseded by a newer one is discarded instead of overwriting it.
  const fetchData = useCallback(async () => {
    const generation = ++snapshotGenerationRef.current;
    try {
      const [game, currentLetters, usedLetters] = await Promise.all([
        GAMES.hangman.gameService.getGameById(params.gameId),
        GAMES.hangman.gameService.getCurrentGameAlphabet(params.gameId),
        GAMES.hangman.gameService.getUsedLetters(params.gameId),
      ]);
      if (generation !== snapshotGenerationRef.current) {
        return;
      }
      setGame(game);
      setCurrentLetters(currentLetters);
      setUsedLetters(usedLetters);
      const gameStats = await GameStatsService.getGameStatsId(game.id);
      if (generation !== snapshotGenerationRef.current) {
        return;
      }
      checkStats(gameStats.gameResult);
    } catch {
      // Keep the last good snapshot rather than blanking the page.
    }
  }, [params.gameId, checkStats]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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
  }, [usedLetters, currentLetters, game, checkImage]);

  // FE-06: serialize guesses — one click, one accepted guess. A second click
  // while a guess is in flight is ignored, and the display is refreshed only
  // from the canonical snapshot after the guess settles.
  const updateGame = async (letter) => {
    if (guessInFlightRef.current) {
      return;
    }
    guessInFlightRef.current = true;
    setIsGuessing(true);
    try {
      await GAMES.hangman.gameService.updateGame(params.gameId, letter);
      await fetchData();
    } catch {
      await fetchData();
    } finally {
      guessInFlightRef.current = false;
      setIsGuessing(false);
    }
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
                      disabled={isGuessing}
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
                  <h2 id="titleId" style={{ textAlign: "center" }}>
                    Hangman Game
                  </h2>
                  <h3 className="hiddenWord" style={{ textAlign: "center" }}>
                    {game.hiddenWord.split("").join(" ")}
                  </h3>
                </Row>
                <Row className="rowImage">
                  <img className="imageGameRow" src={imageHangman} alt="hangman" />
                </Row>
              </Col>
            )}
          </Row>
        </Container>
      </form>
      {loserPopup && (
        <ResultPopup
          result="lost"
          show={loserPopup}
          homePath={GAMES.hangman.homeRoute}
          word={game.currentWord}
        />
      )}
      {winnerPopup && (
        <ResultPopup
          result="won"
          show={winnerPopup}
          homePath={GAMES.hangman.homeRoute}
          word={game.currentWord}
        />
      )}
    </div>
  );
};

export default HangmanSingleplayerGamePage;
