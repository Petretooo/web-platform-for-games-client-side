import { useCallback, useMemo, useRef, useState, useEffect } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import { useStompConnection } from "../../hooks/useStompConnection";
import { parseBroadcast, ROOM_STATUSES } from "../../utils/stompContract";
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
import { useAuth } from "../../context/AuthContext";
import { deriveGameOutcome } from "../../utils/gameOutcome";
import { isStaleBroadcast, moveCommandFields, versionFromBroadcast } from "../../utils/moveCommand";
import ResultPopup from "../../components/popup/ResultPopup";
import ChatPopup from "../../components/popup/ChatPopup";
import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";
import { errorMessage } from "../../services/apiError";

const hangmanConfig = GAMES.hangman;

// One image per remaining-tries value; anything above 4 shows the first.
const HANGMAN_IMAGES = [hangmanSix, hangmanFive, hangmanFour, hangmanThree, hangmanTwo, hangmanOne];

const HangmanMultiplayerGamePage = () => {
  const [chatPopup, setChatPopup] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPopup] = useState(false);
  const [disableAlphabet, setDisableAlphabet] = useState(false);
  const [game, setGame] = useState({});
  const [usedLetters, setUsedLetters] = useState([]);
  const [alphabet, setAlphabet] = useState([]);
  const { user } = useAuth();
  const [isGuessing, setIsGuessing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const hasLoadedRef = useRef(false);
  const guessInFlightRef = useRef(false);
  const snapshotGenerationRef = useRef(0);
  // GAME-14: last authoritative room version seen in a broadcast or snapshot.
  const versionRef = useRef(null);
  // RT-03: guesses are blocked while a resync snapshot is in flight.
  const resyncInFlightRef = useRef(false);
  const params = useParams();
  const { send, subscribe, status } = useStompConnection(hangmanConfig.wsPath, {
    onConnected: () => {
      subscribe(gameTopicDestination(hangmanConfig.key, params.roomId), handleBroadcast);
      joinRoom();
      // RT-03: every (re)connect restores the authoritative snapshot, so a
      // reload mid-game recovers board, tries and result instead of waiting
      // for the next broadcast.
      refreshSnapshot();
    },
  });

  const hangmanImage = useMemo(
    () => HANGMAN_IMAGES[Math.min(Math.max(game.numberTries ?? 5, 0), 5)],
    [game.numberTries],
  );

  const applyGameResult = useCallback((gameResult) => {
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
        setDrawPopup(true);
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
    resyncInFlightRef.current = true;
    const currentUser = AuthenticationService.getCurrentUser();
    const roomId = params.roomId;
    try {
      // RT-03: the room info carries the authoritative gameVersion (the
      // per-player game DTO does not); adopt it so stale broadcasts and
      // guesses are guarded after a reconnect.
      const roomInfoPromise =
        typeof hangmanConfig.roomService.getRoomById === "function"
          ? hangmanConfig.roomService.getRoomById(roomId).catch(() => null)
          : Promise.resolve(null);
      const [fetchedGame, fetchedAlphabet, fetchedUsedLetters, roomInfo] = await Promise.all([
        hangmanConfig.roomService.getRoomGame(roomId, currentUser.username),
        hangmanConfig.roomService.getAlphabet(roomId, currentUser.username),
        hangmanConfig.roomService.getUsedLetters(roomId, currentUser.username),
        roomInfoPromise,
      ]);
      if (generation !== snapshotGenerationRef.current) {
        return;
      }
      if (
        Number.isInteger(roomInfo?.gameVersion) &&
        (versionRef.current === null || roomInfo.gameVersion >= versionRef.current)
      ) {
        versionRef.current = roomInfo.gameVersion;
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
    } finally {
      if (generation === snapshotGenerationRef.current) {
        resyncInFlightRef.current = false;
      }
    }
  }, [params.roomId, applyGameResult]);

  useEffect(() => {
    refreshSnapshot();
  }, [refreshSnapshot]);

  // FE-06: serialize guesses — one click, one accepted guess. The REST call
  // applies the guess; only after it succeeds is the WS outcome check sent,
  // then the display is refreshed from the canonical snapshot. A second click
  // while a guess is in flight is ignored, and a failed REST call sends no WS.
  const submitGuess = async (letter) => {
    // RT-03: never submit while disconnected or while a resync snapshot is
    // in flight — the guess would be played against a stale board.
    if (status !== "connected" || resyncInFlightRef.current) {
      return;
    }
    if (guessInFlightRef.current) {
      return;
    }
    guessInFlightRef.current = true;
    setIsGuessing(true);
    const currentUser = AuthenticationService.getCurrentUser();
    try {
      await hangmanConfig.roomService.submitMove(params.roomId, currentUser.username, letter);
      // GAME-14: one moveId per guess, so a WS retry returns the stored
      // outcome instead of re-checking the same letter.
      sendGuess(letter, currentUser, moveCommandFields(versionRef.current));
      await refreshSnapshot();
    } catch {
      await refreshSnapshot();
    } finally {
      guessInFlightRef.current = false;
      setIsGuessing(false);
    }
  };

  const applyBroadcast = (broadcast) => {
    // RT-03: a stale or duplicate broadcast must not roll the UI backward.
    if (isStaleBroadcast(broadcast, versionRef.current)) {
      return;
    }
    // GAME-14: adopt the authoritative version (also on rejections, which
    // carry the current version as resync metadata).
    versionRef.current = versionFromBroadcast(broadcast, versionRef.current);
    const currentUser = AuthenticationService.getCurrentUser();

    if (broadcast.userOutOfTriesId === currentUser.userId) {
      setDisableAlphabet(true);
    }

    // One canonical outcome (isDraw / winnerId / loserId) -> exactly one popup.
    const outcome = deriveGameOutcome(broadcast, currentUser.userId);
    if (outcome !== "none") {
      setDisableAlphabet(true);
    }
    setWinnerPopup(outcome === "won");
    setLoserPopup(outcome === "lost");
    setDrawPopup(outcome === "draw");
  };

  const joinRoom = () => {
    const currentUser = AuthenticationService.getCurrentUser();
    send(gameMessageDestination(hangmanConfig.key, params.roomId), {
      senderName: currentUser.userId,
      status: "JOIN",
    });
  };

  const handleBroadcast = (payload) => {
    // RT-01: drop malformed, wrong-version or unknown-status payloads
    // instead of applying them; keep the current state.
    const broadcast = parseBroadcast(payload, { statuses: ROOM_STATUSES });
    if (!broadcast) {
      return;
    }
    applyBroadcast(broadcast);
    // FE-06: a broadcast (including a remote player's guess) refreshes the
    // canonical snapshot, not just the outcome popups.
    refreshSnapshot();
  };

  const sendGuess = (letter, currentUser, commandFields) => {
    send(gameMessageDestination(hangmanConfig.key, params.roomId), {
      userId: currentUser.userId,
      senderName: currentUser.username,
      message: letter,
      status: "MESSAGE",
      ...(commandFields ?? moveCommandFields(versionRef.current)),
    });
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
          {user && (
            <Container>
              <Row>
                <Col>
                  <Row className="rowLetters">
                    <h3 className="usedLetters">Used letters: {usedLetters}</h3>
                    <h3>Number tries remaining: {game.numberTries}</h3>
                  </Row>
                  <Row className="rowAlphabet">
                    <div>
                      {alphabet.map((letter) => (
                        <button
                          disabled={disableAlphabet || isGuessing}
                          onClick={() => submitGuess(letter)}
                          key={letter}
                          className="alphabet-buttons"
                          type="button"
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
                <button className="chatButtonShow" type="button" onClick={() => setChatPopup(true)}>
                  Chat
                </button>
              </Row>
            </Container>
          )}
        </div>
      )}
      {loserPopup && (
        <ResultPopup
          result="lost"
          show={loserPopup}
          homePath={hangmanConfig.homeRoute}
          word={game.currentWord}
        />
      )}
      {winnerPopup && (
        <ResultPopup
          result="won"
          show={winnerPopup}
          homePath={hangmanConfig.homeRoute}
          word={game.currentWord}
        />
      )}
      {drawPopup && (
        <ResultPopup
          result="draw"
          show={drawPopup}
          homePath={hangmanConfig.homeRoute}
          word={game.currentWord}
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
