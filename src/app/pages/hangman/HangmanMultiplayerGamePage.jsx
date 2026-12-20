/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useEffect, useRef } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import { over } from "stompjs";
import SockJS from "sockjs-client";
import ChatRoom from "../../components/ChatRoom";
import getWsUrl from "../../services/WebSocketUrl";

import "../../css/wrapperHangman.css";
import "../../css/gamePage.css";
import "../../css/multiplayerHangmanGamePage.css";

import hangmanOne from "../../img/hangmanOne.png";
import hangmanTwo from "../../img/hangmanTwo.png";
import hangmanThree from "../../img/hangmanThree.png";
import hangmanFour from "../../img/hangmanFour.png";
import hangmanFive from "../../img/hangmanFive.png";
import hangmanSix from "../../img/hangmanSix.png";

import HangmanGameRoomService from "../../services/HangmanGameRoomService";
import GameStatsService from "../../services/GameStatsService";
import AuthenticationService from "../../services/AuthenticationService";
import MultiplayerGameLost from "../../components/popup/hangman/MultiplayerGameLost";
import MultiplayerGameWon from "../../components/popup/hangman/MultiplayerGameWon";
import MultiplayerGameDraw from "../../components/popup/hangman/MultiplayerGameDraw";
import ChatPopup from "../../components/popup/hangman/ChatPopup";

const HangmanMultiplayerGamePage = () => {
  const stompClientRef = useRef(null);
  const [imageHangman, setImageHangman] = useState(hangmanOne);
  const [chatPopup, setChatPopup] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPop] = useState(false);
  const [disableAlphabet, setDisableAlphabet] = useState(false);
  const [game, setGame] = useState({});
  const [usedLetters, setUsedLetters] = useState([]);
  const [currentLetters, setCurrentLetters] = useState([]);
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
    const fetchedUser = AuthenticationService.getCurrentUser();
    const roomId = params.roomId;

    HangmanGameRoomService.getRoomGame(roomId, fetchedUser.username).then(
      (game) => {
        setGame(game);
        GameStatsService.getGameStatsId(game.id).then((gameStats) => {
          checkImage(game.numberTries);
          checkStats(gameStats.gameResult);
        });
      }
    );

    HangmanGameRoomService.getCurrentGameAlphabet(
      roomId,
      fetchedUser.username
    ).then((currentLetters) => {
      setCurrentLetters(currentLetters);
    });

    HangmanGameRoomService.getUsedLetters(roomId, fetchedUser.username).then(
      (usedLetters) => {
        setUsedLetters(usedLetters);
      }
    );
  };

  const updateGame = (letter) => {
    const fetchedUser = AuthenticationService.getCurrentUser();

    HangmanGameRoomService.updateGame(
      params.roomId,
      fetchedUser.username,
      letter
    ).then(() => {
      sendValue(letter);
      fetchData();
    });
  };

  const checkStats = (gameResult) => {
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
  };

  const checkGame = (payloadData) => {
    const fetchedUser = AuthenticationService.getCurrentUser();

    if (payloadData.userOutOfTriesId === fetchedUser.userId) {
      setDisableAlphabet(true);
    }

    if (payloadData.isDraw) {
      setDisableAlphabet(true);
      setDrawPop(true);
      return;
    }

    if (payloadData.isDraw && payloadData.loserId === fetchedUser.userId) {
      setDisableAlphabet(true);
      setDrawPop(true);
      return;
    }

    if (payloadData.loserId === fetchedUser.userId) {
      setDisableAlphabet(true);
      setLoserPopup(true);
      return;
    }

    if (payloadData.winnerId === fetchedUser.userId) {
      setDisableAlphabet(true);
      setWinnerPopup(true);
      return;
    }
  };

  const connect = (userId) => {
    if (stompClientRef.current) {
      return;
    }
    let Sock = new SockJS(getWsUrl("/hangman-ws"));
    stompClientRef.current = over(Sock);
    stompClientRef.current.connect({}, () => onConnected(params.roomId, userId), onError);
  };

  const onConnected = (userId) => {
    setUserData((prev) => ({ ...prev, connected: true }));
    stompClientRef.current.subscribe(`/hangman/${params.roomId}`, onMessageReceived);
    userJoin(userId);
  };

  const userJoin = (userId) => {
    var chatMessage = {
      senderName: userId,
      status: "JOIN",
    };
    stompClientRef.current.send(
      `/app/message/hangman/${params.roomId}`,
      {},
      JSON.stringify(chatMessage)
    );
  };

  const onMessageReceived = (payload) => {
    var payloadData = JSON.parse(payload.body);
    setPublicChats((prev) => [...prev, payloadData]);
    checkGame(payloadData);
  };

  const sendValue = (letter) => {
    if (stompClientRef.current) {
      var chatMessage = {
        userId: user.userId,
        senderName: user.username,
        message: letter,
        status: "MESSAGE",
      };
      stompClientRef.current.send(
        `/app/message/hangman/${params.roomId}`,
        {},
        JSON.stringify(chatMessage)
      );
      setUserData((prev) => ({ ...prev, message: "" }));
    }
  };

  const onError = (err) => {
    console.error("STOMP connection error:", err);
  };

  const checkImage = (tries) => {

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
                  <h3>Number tries remaining: {game.numberTries}</h3>
                </Row>
                <Row className="rowAlphabet">
                  <div>
                    {currentLetters.map((e) => (
                      <button
                        disabled={disableAlphabet}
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
              {game.hiddenWord && (
                <Col>
                  <Row className="rowWord">
                    <h2 id="titleId" align="center">
                      Hangman Game
                    </h2>
                    <h3 className="hiddenWord" align="center">
                      {game.hiddenWord.split("").join(" ")}
                    </h3>
                  </Row>
                  <Row className="rowImage">
                    <img
                      className="imageGameRow"
                      src={imageHangman}
                      alt="hangman"
                    />
                  </Row>
                </Col>
              )}
              <button
                className="chatButtonShow"
                type="button"
                onClick={() => openChatPopup()}
              >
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
        <MultiplayerGameLost
          word={game.currentWord}
          showGameLostPopup={loserPopup}
        />
      )}
      {winnerPopup && (
        <MultiplayerGameWon
          word={game.currentWord}
          showGameWinnerPopup={winnerPopup}
        />
      )}
      {drawPopup && (
        <MultiplayerGameDraw
          word={game.currentWord}
          showGameDrawPopup={drawPopup}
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
