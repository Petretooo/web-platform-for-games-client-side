import { useCallback, useRef, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import AppNavbar from "../../components/AppNavbar";
import ResultPopup from "../../components/popup/ResultPopup";
import ChatRoom from "../../components/ChatRoom";
import { useStompConnection } from "../../hooks/useStompConnection";
import { GAMES } from "../../config/games";
import { gameMessageDestination, gameTopicDestination } from "../../constants/websocket";
import AuthenticationService from "../../services/AuthenticationService";
import { useAuth } from "../../context/AuthContext";
import { deriveGameOutcome, isTerminalOutcome } from "../../utils/gameOutcome";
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
  const { user } = useAuth();
  const params = useParams();
  const { send, subscribe } = useStompConnection(game.wsPath, {
    onConnected: () => {
      subscribe(gameTopicDestination(game.key, params.roomId), handleBroadcast);
      joinRoom();
    },
  });

  const sendMove = useCallback(
    (position) => {
      const currentUser = AuthenticationService.getCurrentUser();
      send(gameMessageDestination(game.key, params.roomId), {
        senderId: currentUser.userId,
        message: position,
        status: "MESSAGE",
      });
    },
    [params.roomId, send],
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
    game.roomService
      .getRoomGame(params.roomId)
      .then((gameDetails) => {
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
      });
  }, [params.roomId, applyGameDetails]);

  useEffect(() => {
    loadRoomGame();
  }, [loadRoomGame]);

  const applyBroadcast = (broadcast) => {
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
    let broadcast;
    try {
      broadcast = JSON.parse(payload.body);
    } catch {
      return; // Rejected / malformed payload: keep the current grid.
    }
    if (broadcast.gameDetails === null || broadcast.gameDetails === undefined) {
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
