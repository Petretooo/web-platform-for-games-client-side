import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import Board from "./Board";
import { over } from "stompjs";
import SockJS from "sockjs-client";

import AppNavbar from "../../components/AppNavbar";
import MultiplayerGameLost from "../../components/popup/tictactoe/MultiplayerGameLost";
import MultiplayerGameWon from "../../components/popup/tictactoe/MultiplayerGameWon";
import MultiplayerGameDraw from "../../components/popup/tictactoe/MultiplayerGameDraw";
import ChatRoom from "../../components/ChatRoom";

import AuthenticationService from "../../services/AuthenticationService";
import TicTacToeGameRoomService from "../../services/TicTacToeGameRoomService";
import getWsUrl from "../../services/WebSocketUrl";

import "../../css/tictactoeGame.css";

var stompClient = null;
const TicTacToeMultiplayerGamePage = () => {
  const [renderHistory, setRenderHistyory] = useState([Array(9).fill(null)][0]);

  const [disableBoard, setDisableBoard] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPop] = useState(false);

  const [game, setGame] = useState({});
  const [user, setUser] = useState({});
  const params = useParams();
  const [publicChats, setPublicChats] = useState([]);
  const [userData, setUserData] = useState({
    userId: "",
    username: "",
    receivername: "",
    connected: false,
    message: "",
  });

  useEffect(() => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    setUser(fetchedUser);
    connect(fetchedUser.userId);
    fetchData();
  }, []);

  const fetchData = () => {
    const roomId = params.roomId;
    TicTacToeGameRoomService.getRoomGame(roomId).then((game) => {
      setGame(game);
    });
  };

  const handleClick = (i) => {
    sendValue(i);
  };

  const checkGame = (payloadData) => {
    setRenderHistyory(payloadData.squares);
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

    if (payloadData.draw) {
      setDisableBoard(true);
      setDrawPop(true);
      return;
    }

    if (payloadData.isDraw) {
      setDisableBoard(true);
      setDrawPop(true);
      return;
    }

    if (payloadData.loserId === fetchedUser.userId) {
      setDisableBoard(true);
      setLoserPopup(true);
      return;
    }

    if (payloadData.winnerId === fetchedUser.userId) {
      setDisableBoard(true);
      setWinnerPopup(true);
      return;
    }
  };

  const connect = (userId) => {
    let Sock = new SockJS(getWsUrl("/tictactoe-ws"));
    stompClient = over(Sock);
    stompClient.connect({}, () => onConnected(params.roomId, userId), onError);
  };

  const onConnected = (userId) => {
    setUserData({ ...userData, connected: true });
    stompClient.subscribe(`/tictactoe/${params.roomId}`, onMessageReceived);
    userJoin(userId);
  };

  const userJoin = (userId) => {
    var chatMessage = {
      senderId: userId,
      status: "JOIN",
    };
    stompClient.send(
      `/app/message/tictactoe/${params.roomId}`,
      {},
      JSON.stringify(chatMessage)
    );
  };

  const onMessageReceived = (payload) => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    var payloadData = JSON.parse(payload.body);
    publicChats.push(payloadData);
    console.log(payloadData);
    setPublicChats([...publicChats]);
    if (payloadData.squares === null) {
      if (payloadData.senderId === fetchedUser.userId) {
        console.log("1");
        setDisableBoard(false);
      } else {
        console.log("2");
        setDisableBoard(true);
      }
    } else {
      checkGame(payloadData);
    }
  };

  const sendValue = (position) => {
    if (stompClient) {
      var chatMessage = {
        senderId: user.userId,
        message: position,
        squares: renderHistory,
        status: "MESSAGE",
      };
      stompClient.send(
        `/app/message/tictactoe/${params.roomId}`,
        {},
        JSON.stringify(chatMessage)
      );
      setUserData({ ...userData, message: "" });
    }
  };

  const onError = (err) => {
    console.log(err);
  };

  return (
    <>
      <AppNavbar />
      {user.username && (
        <Container>
          <Row>
            <Col>
              <Board
                disable={disableBoard}
                squares={renderHistory}
                onClick={handleClick}
              />
            </Col>
            <Col>
              <ChatRoom username={user.username} roomId={params.roomId} />
            </Col>
          </Row>
        </Container>
      )}

      {loserPopup && <MultiplayerGameLost showGameLostPopup={loserPopup} />}
      {winnerPopup && <MultiplayerGameWon showGameWinnerPopup={winnerPopup} />}
      {drawPopup && <MultiplayerGameDraw showGameDrawPopup={drawPopup} />}
    </>
  );
};

export default TicTacToeMultiplayerGamePage;
