import { useCallback, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import Board from "./Board";
import AppNavbar from "../../components/AppNavbar";
import ResultPopup from "../../components/popup/ResultPopup";
import ChatRoom from "../../components/ChatRoom";
import { useStompConnection } from "../../hooks/useStompConnection";
import { parseBroadcast, ROOM_STATUSES } from "../../utils/stompContract";
import { GAMES } from "../../config/games";
import { gameMessageDestination, gameTopicDestination } from "../../constants/websocket";
import AuthenticationService from "../../services/AuthenticationService";
import { useAuth } from "../../context/AuthContext";
import { deriveGameOutcome, isTerminalOutcome } from "../../utils/gameOutcome";
import { isStaleBroadcast, moveCommandFields, versionFromBroadcast } from "../../utils/moveCommand";
import "../../css/games/tictactoe/tictactoeGame.css";

const game = GAMES.tictactoe;

// The server's board string uses '.' for an empty cell; the Board renders
// null for empty squares.
const squaresFromBoard = (board) =>
  typeof board === "string" && board.length === 9
    ? board.split("").map((cell) => (cell === "." ? null : cell))
    : null;

const TicTacToeMultiplayerGamePage = () => {
  const [squares, setSquares] = useState(Array(9).fill(null));
  const [disableBoard, setDisableBoard] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPopup] = useState(false);
  // GAME-14: last authoritative game version seen in a broadcast or snapshot.
  const versionRef = useRef(null);
  // RT-03: a snapshot fetch superseded by a newer one is discarded, and
  // moves are blocked while a resync is in flight.
  const snapshotGenerationRef = useRef(0);
  const resyncInFlightRef = useRef(false);

  const { user } = useAuth();
  const params = useParams();
  const { send, subscribe, status } = useStompConnection(game.wsPath, {
    onConnected: () => {
      subscribe(gameTopicDestination(game.key, params.roomId), handleBroadcast);
      joinRoom();
      // RT-03: every (re)connect restores the authoritative snapshot, so a
      // reload mid-game recovers board, turn and result instead of waiting
      // for the next broadcast.
      resyncSnapshot();
    },
  });

  // RT-03: fetch the server-side board and adopt it only when it is not
  // older than the version already applied, so a slow snapshot can never
  // roll the UI backward.
  const resyncSnapshot = useCallback(() => {
    const generation = ++snapshotGenerationRef.current;
    resyncInFlightRef.current = true;
    const currentUser = AuthenticationService.getCurrentUser();
    const roomService = game.roomService;
    const snapshotPromise = roomService.getRoomGame(params.roomId);
    const roomPromise =
      typeof roomService.getRoomById === "function"
        ? roomService.getRoomById(params.roomId).catch(() => null)
        : Promise.resolve(null);
    Promise.all([snapshotPromise, roomPromise])
      .then(([snapshot, room]) => {
        if (generation !== snapshotGenerationRef.current) {
          return;
        }
        const nextSquares = squaresFromBoard(snapshot?.board);
        if (!nextSquares) {
          return;
        }
        if (
          Number.isInteger(snapshot.gameVersion) &&
          Number.isInteger(versionRef.current) &&
          snapshot.gameVersion < versionRef.current
        ) {
          return;
        }
        versionRef.current = versionFromBroadcast(snapshot, versionRef.current);
        setSquares(nextSquares);
        if (snapshot.winnerUsername) {
          setWinnerPopup(snapshot.winnerUsername === currentUser.username);
          setLoserPopup(snapshot.winnerUsername !== currentUser.username);
          setDrawPopup(false);
          setDisableBoard(true);
          return;
        }
        if (nextSquares.every((cell) => cell !== null)) {
          setDrawPopup(true);
          setWinnerPopup(false);
          setLoserPopup(false);
          setDisableBoard(true);
          return;
        }
        // Turn is derived from the board, as on the server: X (the first
        // player) starts and turns alternate. Without the room's slot
        // mapping the turn is unknown, so stay disabled until a broadcast
        // arrives.
        const xCount = nextSquares.filter((cell) => cell === "X").length;
        const oCount = nextSquares.filter((cell) => cell === "O").length;
        const expectedUserId = xCount === oCount ? room?.firstUser : room?.secondUser;
        setDisableBoard(expectedUserId !== currentUser.userId);
      })
      .catch(() => {
        // Keep the last good board; the next broadcast or reconnect retries.
      })
      .finally(() => {
        if (generation === snapshotGenerationRef.current) {
          resyncInFlightRef.current = false;
        }
      });
  }, [params.roomId]);

  const applyBroadcast = (broadcast) => {
    // GAME-14: adopt the authoritative version (also on rejections, which
    // carry the current version as resync metadata).
    versionRef.current = versionFromBroadcast(broadcast, versionRef.current);
    // Never blank the board on a rejected / malformed payload.
    if (Array.isArray(broadcast.squares)) {
      setSquares(broadcast.squares);
    }
    const currentUser = AuthenticationService.getCurrentUser();

    if (broadcast.senderId === currentUser.userId) {
      if (broadcast.tryAgain === true) {
        setDisableBoard(false);
      } else {
        setDisableBoard(true);
      }
    } else {
      setDisableBoard(false);
    }

    // One canonical outcome (isDraw / winnerId / loserId) -> exactly one popup.
    const outcome = deriveGameOutcome(broadcast, currentUser.userId);
    if (isTerminalOutcome(outcome)) {
      setDisableBoard(true);
    }
    setWinnerPopup(outcome === "won");
    setLoserPopup(outcome === "lost");
    setDrawPopup(outcome === "draw");
  };

  const joinRoom = () => {
    const currentUser = AuthenticationService.getCurrentUser();
    send(gameMessageDestination(game.key, params.roomId), {
      senderId: currentUser.userId,
      status: "JOIN",
    });
  };

  const handleBroadcast = (payload) => {
    const currentUser = AuthenticationService.getCurrentUser();
    // RT-01: drop malformed, wrong-version or unknown-status payloads
    // instead of applying them; keep the current board.
    const broadcast = parseBroadcast(payload, { statuses: ROOM_STATUSES });
    if (!broadcast) {
      return;
    }
    // RT-03: a stale or duplicate broadcast must not roll the UI backward.
    if (isStaleBroadcast(broadcast, versionRef.current)) {
      return;
    }
    if (broadcast.squares === null || broadcast.squares === undefined) {
      versionRef.current = versionFromBroadcast(broadcast, versionRef.current);
      if (broadcast.senderId === currentUser.userId) {
        setDisableBoard(false);
      } else {
        setDisableBoard(true);
      }
    } else {
      applyBroadcast(broadcast);
    }
  };

  const sendMove = (position) => {
    // RT-03: never submit while disconnected or while a resync snapshot is
    // in flight — the move would be played against a stale board.
    if (status !== "connected" || resyncInFlightRef.current) {
      return;
    }
    // Read the current user fresh, as joinRoom does, instead of relying on
    // the `user` state captured at mount.
    const currentUser = AuthenticationService.getCurrentUser();
    send(gameMessageDestination(game.key, params.roomId), {
      senderId: currentUser.userId,
      message: position,
      squares,
      status: "MESSAGE",
      ...moveCommandFields(versionRef.current),
    });
  };

  return (
    <>
      <AppNavbar />
      {user.username && (
        <Container>
          <Row>
            <Col>
              <Board disabled={disableBoard} squares={squares} onClick={sendMove} />
            </Col>
            <Col>
              <ChatRoom username={user.username} roomId={params.roomId} />
            </Col>
          </Row>
        </Container>
      )}

      {loserPopup && <ResultPopup result="lost" show={loserPopup} homePath={game.homeRoute} />}
      {winnerPopup && <ResultPopup result="won" show={winnerPopup} homePath={game.homeRoute} />}
      {drawPopup && <ResultPopup result="draw" show={drawPopup} homePath={game.homeRoute} />}
    </>
  );
};

export default TicTacToeMultiplayerGamePage;
