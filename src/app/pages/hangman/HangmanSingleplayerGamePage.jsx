import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { GAMES } from "../../config/games";
import GameStatsService from "../../services/GameStatsService";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import ResultPopup from "../../components/popup/ResultPopup";
import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";
import { errorMessage } from "../../services/apiError";
import hangmanOne from "../../img/hangmanOne.png";
import hangmanTwo from "../../img/hangmanTwo.png";
import hangmanThree from "../../img/hangmanThree.png";
import hangmanFour from "../../img/hangmanFour.png";
import hangmanFive from "../../img/hangmanFive.png";
import hangmanSix from "../../img/hangmanSix.png";
import "../../css/games/hangman/wrapperHangman.css";
import "../../css/games/hangman/gamePage.css";

// One image per remaining-tries value; anything above 4 shows the first.
const HANGMAN_IMAGES = [hangmanSix, hangmanFive, hangmanFour, hangmanThree, hangmanTwo, hangmanOne];

const HangmanSingleplayerGamePage = () => {
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [game, setGame] = useState({});
  const [usedLetters, setUsedLetters] = useState([]);
  const [alphabet, setAlphabet] = useState([]);
  const [isGuessing, setIsGuessing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const hasLoadedRef = useRef(false);
  const guessInFlightRef = useRef(false);
  const snapshotGenerationRef = useRef(0);
  const params = useParams();

  const hangmanImage = useMemo(
    () => HANGMAN_IMAGES[Math.min(Math.max(game.numberTries ?? 5, 0), 5)],
    [game.numberTries],
  );

  const applyGameResult = useCallback((gameResult) => {
    switch (gameResult) {
      case "WON":
        setWinnerPopup(true);
        break;
      case "LOST":
        setLoserPopup(true);
        break;
      default:
        break;
    }
  }, []);

  // FE-06: one canonical snapshot. Game, alphabet and used letters are read
  // together and applied together, so the UI never mixes versions; a fetch
  // superseded by a newer one is discarded instead of overwriting it.
  const refreshSnapshot = useCallback(async () => {
    const generation = ++snapshotGenerationRef.current;
    try {
      const [fetchedGame, fetchedAlphabet, fetchedUsedLetters] = await Promise.all([
        GAMES.hangman.gameService.getGameById(params.gameId),
        GAMES.hangman.gameService.getAlphabet(params.gameId),
        GAMES.hangman.gameService.getUsedLetters(params.gameId),
      ]);
      if (generation !== snapshotGenerationRef.current) {
        return;
      }
      setGame(fetchedGame);
      setAlphabet(fetchedAlphabet);
      setUsedLetters(fetchedUsedLetters);
      hasLoadedRef.current = true;
      setLoadError("");
      const gameStats = await GameStatsService.getGameStats(fetchedGame.id);
      if (generation !== snapshotGenerationRef.current) {
        return;
      }
      applyGameResult(gameStats.gameResult);
    } catch (err) {
      // Keep the last good snapshot rather than blanking the page; only a
      // failed first load surfaces an error with a retry.
      if (!hasLoadedRef.current) {
        setLoadError(errorMessage(err, "Could not load the game."));
      }
    }
  }, [params.gameId, applyGameResult]);

  useEffect(() => {
    refreshSnapshot();
  }, [refreshSnapshot]);

  useEffect(() => {
    if (game.tries <= 0) {
      setLoserPopup(true);
    }
    if (game.currentWord !== undefined && game.hiddenWord !== undefined) {
      if (game.currentWord === game.hiddenWord) {
        setWinnerPopup(true);
      }
    }
  }, [game]);

  // FE-06: serialize guesses — one click, one accepted guess. A second click
  // while a guess is in flight is ignored, and the display is refreshed only
  // from the canonical snapshot after the guess settles.
  const submitGuess = async (letter) => {
    if (guessInFlightRef.current) {
      return;
    }
    guessInFlightRef.current = true;
    setIsGuessing(true);
    try {
      await GAMES.hangman.gameService.submitMove(params.gameId, letter);
      await refreshSnapshot();
    } catch {
      await refreshSnapshot();
    } finally {
      guessInFlightRef.current = false;
      setIsGuessing(false);
    }
  };

  return (
    <div>
      <AppNavbar />
      {loadError ? (
        <ErrorState message={loadError} onRetry={refreshSnapshot} />
      ) : !game.hiddenWord ? (
        <LoadingState message="Loading game…" />
      ) : (
        <div>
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
                    {alphabet.map((letter) => (
                      <button
                        onClick={() => submitGuess(letter)}
                        key={letter}
                        className="alphabet-buttons"
                        type="button"
                        disabled={isGuessing}
                      >
                        {letter}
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
                    <img className="imageGameRow" src={hangmanImage} alt="hangman" />
                  </Row>
                </Col>
              )}
            </Row>
          </Container>
        </div>
      )}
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
