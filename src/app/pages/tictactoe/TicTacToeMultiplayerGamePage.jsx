import React, { useCallback, useState, useEffect } from "react";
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
import { deriveGameOutcome, isTerminalOutcome } from "../../utils/gameOutcome";
import "../../css/games/tictactoe/tictactoeGame.css";

const game = GAMES.tictactoe;

const TicTacToeMultiplayerGamePage = () => {
  const [renderHistory, setRenderHistyory] = useState([Array(9).fill(null)][0]);

  const [disableBoard, setDisableBoard] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPop] = useState(false);

  const [gameState, setGameState] = useState({});
  const [user, setUser] = useState({});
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

  const fetchData = useCallback(() => {
    game.roomService.getRoomGame(params.roomId).then((fetchedGame) => {
      setGameState(fetchedGame);
    });
  }, [params.roomId]);

  useEffect(() => {
    setUser(AuthenticationService.getCurrentUser());
    fetchData();
  }, [fetchData]);

  const handleClick = (i) => {
    sendValue(i);
  };

  const checkGame = (payloadData) => {
    // Never blank the board on a rejected / malformed payload.
    if (Array.isArray(payloadData.squares)) {
      setRenderHistyory(payloadData.squares);
    }
    const fetchedUser = AuthenticationService.getCurrentUser();

    if (payloadData.senderId === fetchedUser.userId) {
      if (payloadData.tryAgain === true) {
        setDisableBoard(false);
      } else {
        setDisableBoard(true);
      }
    } else {
      setDisableBoard(false);
    }

    // One canonical outcome (isDraw / winnerId / loserId) -> exactly one popup.
    const outcome = deriveGameOutcome(payloadData, fetchedUser.userId);
    if (isTerminalOutcome(outcome)) {
      setDisableBoard(true);
    }
    setWinnerPopup(outcome === "won");
    setLoserPopup(outcome === "lost");
    setDrawPop(outcome === "draw");
  };

  const userJoin = () => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    send(gameMessageDestination(game.key, params.roomId), {
      senderId: fetchedUser.userId,
      status: "JOIN",
    });
  };

  const onMessageReceived = (payload) => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    let payloadData;
    try {
      payloadData = JSON.parse(payload.body);
    } catch {
      return; // Rejected / malformed payload: keep the current board.
    }
    if (payloadData.squares === null || payloadData.squares === undefined) {
      if (payloadData.senderId === fetchedUser.userId) {
        setDisableBoard(false);
      } else {
        setDisableBoard(true);
      }
    } else {
      checkGame(payloadData);
    }
  };

  const sendValue = (position) => {
    // Read the current user fresh, as userJoin does, instead of relying on
    // the `user` state captured at mount.
    const fetchedUser = AuthenticationService.getCurrentUser();
    send(gameMessageDestination(game.key, params.roomId), {
      senderId: fetchedUser.userId,
      message: position,
      squares: renderHistory,
      status: "MESSAGE",
    });
    setUserData((prev) => ({ ...prev, message: "" }));
  };

  return (
    <>
      <AppNavbar />
      {user.username && (
        <Container>
          <Row>
            <Col>
              <Board disable={disableBoard} squares={renderHistory} onClick={handleClick} />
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
