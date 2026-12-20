import React, { useState, useEffect, useRef } from "react";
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

const TicTacToeMultiplayerGamePage = () => {
  const stompClientRef = useRef(null);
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
    return () => {
      if (stompClientRef.current) {
        try {
          stompClientRef.current.disconnect();
        } catch (e) {
          // Socket already closed; nothing to clean up.
        }
        stompClientRef.current = null;
      }
    };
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
    if (stompClientRef.current) {
      return;
    }
    let Sock = new SockJS(getWsUrl("/tictactoe-ws"));
    stompClientRef.current = over(Sock);
    stompClientRef.current.connect({}, () => onConnected(params.roomId, userId), onError);
  };

  const onConnected = (userId) => {
    setUserData((prev) => ({ ...prev, connected: true }));
    stompClientRef.current.subscribe(`/tictactoe/${params.roomId}`, onMessageReceived);
    userJoin(userId);
  };

  const userJoin = (userId) => {
    var chatMessage = {
      senderId: userId,
      status: "JOIN",
    };
    stompClientRef.current.send(
      `/app/message/tictactoe/${params.roomId}`,
      {},
      JSON.stringify(chatMessage)
    );
  };

  const onMessageReceived = (payload) => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    var payloadData = JSON.parse(payload.body);
    publicChats.push(payloadData);
    setPublicChats([...publicChats]);
    if (payloadData.squares === null) {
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
    if (stompClientRef.current) {
      var chatMessage = {
        senderId: user.userId,
        message: position,
        squares: renderHistory,
        status: "MESSAGE",
      };
      stompClientRef.current.send(
        `/app/message/tictactoe/${params.roomId}`,
        {},
        JSON.stringify(chatMessage)
      );
      setUserData((prev) => ({ ...prev, message: "" }));
    }
  };

  const onError = (err) => {
    console.error("STOMP connection error:", err);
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
