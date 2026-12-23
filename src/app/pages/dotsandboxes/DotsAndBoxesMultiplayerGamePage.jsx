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
import { errorMessage } from "../../services/apiError";
import "../../css/games/dotsandboxes/dotsAndBoxesGame.css";

const game = GAMES.dotsandboxes;
const CELL_OFFSET = 60;

const DotsAndBoxesMultiplayerGamePage = () => {
  const [disableBoard, setDisableBoard] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPopup] = useState(false);

  const [grid, setGrid] = useState([]);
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

  const handleEdgeClick = useCallback(
    (event) => {
      const { active, fromDot, toDot } = event.target.dataset;

      if (active === "true") {
        sendMove(`${fromDot}-${toDot}`);
      }
    },
    [sendMove],
  );

  const renderGrid = useCallback(
    (gameDetails) => {
      if (
        !gameDetails ||
        !Array.isArray(gameDetails.boxDetails) ||
        !Array.isArray(gameDetails.edges)
      ) {
        return; // Rejected / malformed payload: keep the current grid.
      }
      const { boxDetails, edges, gameSize } = gameDetails;

      let boxId = 0;
      let lineId = 0;
      let dotId = 0;
      const originX = window.innerWidth / 2 - (gameSize * CELL_OFFSET) / 2;
      const originY = CELL_OFFSET * 2.5;
      const createdGrid = [];
      for (let row = 0; row < gameSize; row++) {
        for (let col = 0; col < gameSize; col++) {
          const x = originX + col * CELL_OFFSET;
          const y = originY + row * CELL_OFFSET;
          createdGrid.push(
            <div key={`${row}-${col}`}>
              {row <= gameSize - 2 && col <= gameSize - 2 && (
                <div
                  className="box"
                  style={{
                    zIndex: col - 1,
                    left: `${x + 2.5}px`,
                    top: `${y + 2.5}px`,
                    backgroundColor: `${boxDetails[boxId].boxColor}`,
                  }}
                  data-id={boxDetails[boxId++].boxName}
                />
              )}
              {col <= gameSize - 2 && (
                <div
                  className="line lineh"
                  style={{
                    zIndex: col,
                    left: `${x}px`,
                    top: `${y}px`,
                    backgroundColor: `${edges[lineId].edgeColor}`,
                  }}
                  data-active={edges[lineId].edgeAvailable}
                  data-from-dot={`${edges[lineId].fromDot}`}
                  data-to-dot={`${edges[lineId++].toDot}`}
                  onClick={handleEdgeClick}
                />
              )}
              {row <= gameSize - 2 && (
                <div
                  className="line linev"
                  style={{
                    zIndex: col,
                    left: `${x}px`,
                    top: `${y}px`,
                    backgroundColor: `${edges[lineId].edgeColor}`,
                  }}
                  data-active={edges[lineId].edgeAvailable}
                  data-from-dot={`${edges[lineId].fromDot}`}
                  data-to-dot={`${edges[lineId++].toDot}`}
                  onClick={handleEdgeClick}
                />
              )}
              <div
                className="dot"
                style={{ zIndex: col, left: `${x - 5}px`, top: `${y - 5}px` }}
                data-box={dotId}
              />
            </div>,
          );
          dotId++;
        }
      }
      setGrid(createdGrid);
    },
    [handleEdgeClick],
  );

  const loadRoomGame = useCallback(() => {
    setLoadError("");
    game.roomService
      .getRoomGame(params.roomId)
      .then((gameDetails) => {
        setGrid([]);
        renderGrid(gameDetails);
        hasLoadedRef.current = true;
      })
      .catch((err) => {
        // Only a failed first load surfaces an error; broadcasts keep the
        // board alive after that.
        if (!hasLoadedRef.current) {
          setLoadError(errorMessage(err, "Could not load the game."));
        }
      });
  }, [params.roomId, renderGrid]);

  useEffect(() => {
    loadRoomGame();
  }, [loadRoomGame]);

  const applyBroadcast = (broadcast) => {
    renderGrid(broadcast.gameDetails);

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
      ) : !hasLoadedRef.current && grid.length === 0 ? (
        <LoadingState message="Loading game…" />
      ) : (
        user.username && (
          <Container>
          <Row>
            <Col>
              {disableBoard ? (
                <div className="gridLocked">{grid}</div>
              ) : (
                <div className="gridUnlocked">{grid}</div>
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
