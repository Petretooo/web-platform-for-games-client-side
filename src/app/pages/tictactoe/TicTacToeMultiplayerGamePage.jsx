import { useState } from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import Board from "./Board";
import AppNavbar from "../../components/AppNavbar";
import ResultPopup from "../../components/popup/ResultPopup";
import ChatRoom from "../../components/ChatRoom";
import { useStompConnection } from "../../hooks/useStompConnection";
import { GAMES } from "../../config/games";
import { gameMessageDestination, gameTopicDestination } from "../../constants/websocket";
import AuthenticationService from "../../services/AuthenticationService";
import { useAuth } from "../../context/AuthContext";
import { deriveGameOutcome, isTerminalOutcome } from "../../utils/gameOutcome";
import "../../css/games/tictactoe/tictactoeGame.css";

const game = GAMES.tictactoe;

const TicTacToeMultiplayerGamePage = () => {
  const [squares, setSquares] = useState(Array(9).fill(null));
  const [disableBoard, setDisableBoard] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPopup] = useState(false);

  const { user } = useAuth();
  const params = useParams();
  const { send, subscribe } = useStompConnection(game.wsPath, {
    onConnected: () => {
      subscribe(gameTopicDestination(game.key, params.roomId), handleBroadcast);
      joinRoom();
    },
  });

  const applyBroadcast = (broadcast) => {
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
    let broadcast;
    try {
      broadcast = JSON.parse(payload.body);
    } catch {
      return; // Rejected / malformed payload: keep the current board.
    }
    if (broadcast.squares === null || broadcast.squares === undefined) {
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
    // Read the current user fresh, as joinRoom does, instead of relying on
    // the `user` state captured at mount.
    const currentUser = AuthenticationService.getCurrentUser();
    send(gameMessageDestination(game.key, params.roomId), {
      senderId: currentUser.userId,
      message: position,
      squares,
      status: "MESSAGE",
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
