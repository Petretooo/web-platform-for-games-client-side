import { useCallback, useRef, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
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
import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";
import { DotsBoard } from "../../components/dots/DotsBoard";
import { buildDotsBoard, dotsBoardOrigin } from "../../utils/dotsBoard";
import { errorMessage } from "../../services/apiError";
import "../../css/games/dotsandboxes/dotsAndBoxesGame.css";

const game = GAMES.dotsandboxes;

const DotsAndBoxesMultiplayerGamePage = () => {
  const [disableBoard, setDisableBoard] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPopup] = useState(false);

  const [board, setBoard] = useState(null);
  const [loadError, setLoadError] = useState("");
  const hasLoadedRef = useRef(false);
  // GAME-14: last authoritative room version seen in a broadcast or snapshot.
  const versionRef = useRef(null);
  // RT-03: moves are blocked while a resync snapshot is in flight.
  const resyncInFlightRef = useRef(false);
  const { user } = useAuth();
  const params = useParams();
  const { send, subscribe, status } = useStompConnection(game.wsPath, {
    onConnected: () => {
      subscribe(gameTopicDestination(game.key, params.roomId), handleBroadcast);
      joinRoom();
      // RT-03: every (re)connect restores the authoritative board, so a
      // reload mid-game recovers the position instead of waiting for the
      // next broadcast.
      loadRoomGame();
    },
  });

  const sendMove = useCallback(
    (position) => {
      // RT-03: never submit while disconnected or while a resync snapshot
      // is in flight — the move would be played against a stale board.
      if (status !== "connected" || resyncInFlightRef.current) {
        return;
      }
      const currentUser = AuthenticationService.getCurrentUser();
      send(gameMessageDestination(game.key, params.roomId), {
        senderId: currentUser.userId,
        message: position,
        status: "MESSAGE",
        ...moveCommandFields(versionRef.current),
      });
    },
    [params.roomId, send, status],
  );

  const handleEdgeSelect = useCallback(
    (edge) => {
      if (edge.available) {
        sendMove(`${edge.fromDot}-${edge.toDot}`);
      }
    },
    [sendMove],
  );

  // Rejected / malformed payloads keep the current board (FE-07).
  const applyGameDetails = useCallback((gameDetails) => {
    if (!gameDetails || !Number.isInteger(gameDetails.gameSize)) {
      return;
    }
    const nextBoard = buildDotsBoard(
      gameDetails,
      dotsBoardOrigin(gameDetails.gameSize, window.innerWidth),
    );
    if (nextBoard) {
      setBoard(nextBoard);
    }
  }, []);

  const loadRoomGame = useCallback(() => {
    setLoadError("");
    resyncInFlightRef.current = true;
    game.roomService
      .getRoomGame(params.roomId)
      .then((gameDetails) => {
        // RT-03: a snapshot older than the version already applied must
        // not roll the board backward.
        if (
          Number.isInteger(gameDetails?.gameVersion) &&
          Number.isInteger(versionRef.current) &&
          gameDetails.gameVersion < versionRef.current
        ) {
          return;
        }
        versionRef.current = versionFromBroadcast(gameDetails, versionRef.current);
        setBoard(null);
        applyGameDetails(gameDetails);
        hasLoadedRef.current = true;
      })
      .catch((err) => {
        // Only a failed first load surfaces an error; broadcasts keep the
        // board alive after that.
        if (!hasLoadedRef.current) {
          setLoadError(errorMessage(err, "Could not load the game."));
        }
      })
      .finally(() => {
        resyncInFlightRef.current = false;
      });
  }, [params.roomId, applyGameDetails]);

  useEffect(() => {
    loadRoomGame();
  }, [loadRoomGame]);

  const applyBroadcast = (broadcast) => {
    // RT-03: a stale or duplicate broadcast must not roll the board backward.
    if (isStaleBroadcast(broadcast, versionRef.current)) {
      return;
    }
    // GAME-14: adopt the authoritative version (also on rejections, which
    // carry the current version as resync metadata).
    versionRef.current = versionFromBroadcast(broadcast, versionRef.current);
    applyGameDetails(broadcast.gameDetails);

    const currentUser = AuthenticationService.getCurrentUser();

    if (broadcast.senderId === currentUser.userId) {
      if (broadcast.tryAgain === true) {
        setDisableBoard(false);
      } else {
        setDisableBoard(true);
      }
    } else {
      if (broadcast.tryAgain === true) {
        setDisableBoard(true);
      } else {
        setDisableBoard(false);
      }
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
    // instead of applying them; keep the current grid.
    const broadcast = parseBroadcast(payload, { statuses: ROOM_STATUSES });
    if (!broadcast) {
      return;
    }
    if (broadcast.gameDetails === null || broadcast.gameDetails === undefined) {
      // RT-03: never let a stale acknowledgement roll the tracked version back.
      if (isStaleBroadcast(broadcast, versionRef.current)) {
        return;
      }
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

  return (
    <>
      <AppNavbar />
      {loadError ? (
        <ErrorState message={loadError} onRetry={loadRoomGame} />
      ) : !hasLoadedRef.current && board === null ? (
        <LoadingState message="Loading game…" />
      ) : (
        user.username && (
          <Container>
            <Row>
              <Col>
                {board && (
                  <DotsBoard
                    board={board}
                    disabled={disableBoard}
                    onEdgeSelect={handleEdgeSelect}
                  />
                )}
              </Col>
              <Col>
                <ChatRoom username={user.username} roomId={params.roomId} />
              </Col>
            </Row>
          </Container>
        )
      )}

      {loserPopup && <ResultPopup result="lost" show={loserPopup} homePath={game.homeRoute} />}
      {winnerPopup && <ResultPopup result="won" show={winnerPopup} homePath={game.homeRoute} />}
      {drawPopup && <ResultPopup result="draw" show={drawPopup} homePath={game.homeRoute} />}
    </>
  );
};

export default DotsAndBoxesMultiplayerGamePage;
