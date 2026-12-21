import React, { useCallback, useRef, useState, useEffect } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import ChatRoom from "../../components/ChatRoom";
import { useStompConnection } from "../../hooks/useStompConnection";
import { GAMES } from "../../config/games";
import { gameMessageDestination, gameTopicDestination } from "../../constants/websocket";
import "../../css/games/hangman/wrapperHangman.css";
import "../../css/games/hangman/gamePage.css";
import "../../css/games/hangman/multiplayerHangmanGamePage.css";

import hangmanOne from "../../img/hangmanOne.png";
import hangmanTwo from "../../img/hangmanTwo.png";
import hangmanThree from "../../img/hangmanThree.png";
import hangmanFour from "../../img/hangmanFour.png";
import hangmanFive from "../../img/hangmanFive.png";
import hangmanSix from "../../img/hangmanSix.png";

import GameStatsService from "../../services/GameStatsService";
import AuthenticationService from "../../services/AuthenticationService";
import { deriveGameOutcome } from "../../utils/gameOutcome";
import ResultPopup from "../../components/popup/ResultPopup";
import ChatPopup from "../../components/popup/hangman/ChatPopup";

const game = GAMES.hangman;

const HangmanMultiplayerGamePage = () => {
  const [imageHangman, setImageHangman] = useState(hangmanOne);
  const [chatPopup, setChatPopup] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPop] = useState(false);
  const [disableAlphabet, setDisableAlphabet] = useState(false);
  const [gameState, setGameState] = useState({});
  const [usedLetters, setUsedLetters] = useState([]);
  const [currentLetters, setCurrentLetters] = useState([]);
  const [user, setUser] = useState({});
  const [isGuessing, setIsGuessing] = useState(false);
  const guessInFlightRef = useRef(false);
  const snapshotGenerationRef = useRef(0);
  const params = useParams();
  const [userData, setUserData] = useState({
    userId: "",
    username: "",
    receivername: "",
    connected: false,
    message: "",
  });

  const { send, subscribe } = useStompConnection(game.wsPath, {
    onConnected: () => {
      setUserData((prev) => ({ ...prev, connected: true }));
      subscribe(gameTopicDestination(game.key, params.roomId), onMessageReceived);
      userJoin();
    },
  });

  const checkImage = useCallback((tries) => {
    if (tries == 4) {
      setImageHangman(hangmanTwo);
    } else if (tries === 3) {
      setImageHangman(hangmanThree);
    } else if (tries === 2) {
      setImageHangman(hangmanFour);
    } else if (tries === 1) {
      setImageHangman(hangmanFive);
    } else if (tries === 0) {
      setImageHangman(hangmanSix);
    }
  }, []);

  const checkStats = useCallback((gameResult) => {
    switch (gameResult) {
      case "WON":
        setDisableAlphabet(true);
        setWinnerPopup(true);
        break;
      case "LOST":
        setDisableAlphabet(true);
        setLoserPopup(true);
        break;
      case "DRAW":
        setDisableAlphabet(true);
        setDrawPop(true);
        break;
      default:
        break;
    }
  }, []);

  // FE-06: one canonical snapshot. Game, alphabet and used letters are read
  // together and applied together, so the UI never mixes versions; a fetch
  // superseded by a newer one is discarded instead of overwriting it.
  const fetchData = useCallback(async () => {
    const generation = ++snapshotGenerationRef.current;
    const fetchedUser = AuthenticationService.getCurrentUser();
    const roomId = params.roomId;
    try {
      const [fetchedGame, currentLetters, usedLetters] = await Promise.all([
        game.roomService.getRoomGame(roomId, fetchedUser.username),
        game.roomService.getCurrentGameAlphabet(roomId, fetchedUser.username),
        game.roomService.getUsedLetters(roomId, fetchedUser.username),
      ]);
      if (generation !== snapshotGenerationRef.current) {
        return;
      }
      setGameState(fetchedGame);
      setCurrentLetters(currentLetters);
      setUsedLetters(usedLetters);
      checkImage(fetchedGame.numberTries);
      const gameStats = await GameStatsService.getGameStatsId(fetchedGame.id);
      if (generation !== snapshotGenerationRef.current) {
        return;
      }
      checkStats(gameStats.gameResult);
    } catch {
      // Keep the last good snapshot rather than blanking the page.
    }
  }, [params.roomId, checkImage, checkStats]);

  useEffect(() => {
    setUser(AuthenticationService.getCurrentUser());
    fetchData();
  }, [fetchData]);

  // FE-06: serialize guesses — one click, one accepted guess. The REST call
  // applies the guess; only after it succeeds is the WS outcome check sent,
  // then the display is refreshed from the canonical snapshot. A second click
  // while a guess is in flight is ignored, and a failed REST call sends no WS.
  const updateGame = async (letter) => {
    if (guessInFlightRef.current) {
      return;
    }
    guessInFlightRef.current = true;
    setIsGuessing(true);
    const fetchedUser = AuthenticationService.getCurrentUser();
    try {
      await game.roomService.updateGame(params.roomId, fetchedUser.username, letter);
      sendValue(letter, fetchedUser);
      await fetchData();
    } catch {
      await fetchData();
    } finally {
      guessInFlightRef.current = false;
      setIsGuessing(false);
    }
  };

  const checkGame = (payloadData) => {
    const fetchedUser = AuthenticationService.getCurrentUser();

    if (payloadData.userOutOfTriesId === fetchedUser.userId) {
      setDisableAlphabet(true);
    }

    // One canonical outcome (isDraw / winnerId / loserId) -> exactly one popup.
    const outcome = deriveGameOutcome(payloadData, fetchedUser.userId);
    if (outcome !== "none") {
      setDisableAlphabet(true);
    }
    setWinnerPopup(outcome === "won");
    setLoserPopup(outcome === "lost");
    setDrawPop(outcome === "draw");
  };

  const userJoin = () => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    send(gameMessageDestination(game.key, params.roomId), {
      senderName: fetchedUser.userId,
      status: "JOIN",
    });
  };

  const onMessageReceived = (payload) => {
    let payloadData;
    try {
      payloadData = JSON.parse(payload.body);
    } catch {
      return; // Rejected / malformed payload: keep the current state.
    }
    checkGame(payloadData);
    // FE-06: a broadcast (including a remote player's guess) refreshes the
    // canonical snapshot, not just the outcome popups.
    fetchData();
  };

  const sendValue = (letter, fetchedUser) => {
    send(gameMessageDestination(game.key, params.roomId), {
      userId: fetchedUser.userId,
      senderName: fetchedUser.username,
      message: letter,
      status: "MESSAGE",
    });
    setUserData((prev) => ({ ...prev, message: "" }));
  };

  const openChatPopup = () => {
    setChatPopup(true);
  };

  return (
    <div>
      <AppNavbar />
      <form method="post">
        {user && (
          <Container>
            <Row>
              <Col>
                <Row className="rowLetters">
                  <h3 className="usedLetters">Used letters: {usedLetters}</h3>
                  <h3>Number tries remaining: {gameState.numberTries}</h3>
                </Row>
                <Row className="rowAlphabet">
                  <div>
                    {currentLetters.map((e) => (
                      <button
                        disabled={disableAlphabet || isGuessing}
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
              {gameState.hiddenWord && (
                <Col>
                  <Row className="rowWord">
                    <h2 id="titleId" align="center">
                      Hangman Game
                    </h2>
                    <h3 className="hiddenWord" align="center">
                      {gameState.hiddenWord.split("").join(" ")}
                    </h3>
                  </Row>
                  <Row className="rowImage">
                    <img className="imageGameRow" src={imageHangman} alt="hangman" />
                  </Row>
                </Col>
              )}
              <button className="chatButtonShow" type="button" onClick={() => openChatPopup()}>
                Chat
              </button>
              {/* <Col>
                <ChatRoom username={user.username} roomId={params.roomId} />
              </Col> */}
            </Row>
          </Container>
        )}
      </form>
      {loserPopup && (
        <ResultPopup
          result="lost"
          show={loserPopup}
          homePath={game.homeRoute}
          word={gameState.currentWord}
        />
      )}
      {winnerPopup && (
        <ResultPopup
          result="won"
          show={winnerPopup}
          homePath={game.homeRoute}
          word={gameState.currentWord}
        />
      )}
      {drawPopup && (
        <ResultPopup
          result="draw"
          show={drawPopup}
          homePath={game.homeRoute}
          word={gameState.currentWord}
        />
      )}
      {chatPopup && (
        <ChatPopup
          showChatPopup={chatPopup}
          setShowChatPopup={setChatPopup}
          username={user.username}
          roomId={params.roomId}
        />
      )}
    </div>
  );
};

export default HangmanMultiplayerGamePage;
