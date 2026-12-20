import React, { useState, useEffect } from "react";
import AppNavbar from "../../components/AppNavbar";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "react-bootstrap";
import ChatRoom from "../../components/ChatRoom";
import { useStompConnection } from "../../hooks/useStompConnection";
import { GAMES } from "../../config/games";
import "../../css/wrapperHangman.css";
import "../../css/gamePage.css";
import "../../css/multiplayerHangmanGamePage.css";

import hangmanOne from "../../img/hangmanOne.png";
import hangmanTwo from "../../img/hangmanTwo.png";
import hangmanThree from "../../img/hangmanThree.png";
import hangmanFour from "../../img/hangmanFour.png";
import hangmanFive from "../../img/hangmanFive.png";
import hangmanSix from "../../img/hangmanSix.png";

import GameStatsService from "../../services/GameStatsService";
import AuthenticationService from "../../services/AuthenticationService";
import ResultPopup from "../../components/popup/ResultPopup";
import ChatPopup from "../../components/popup/hangman/ChatPopup";

const game = GAMES.hangman;

const HangmanMultiplayerGamePage = () => {
  const [imageHangman, setImageHangman] = useState(hangmanOne);
  const [chatPopup, setChatPopup] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPop] = useState(false);
  const [disableAlphabet, setDisableAlphabet] = useState(false);
  const [gameState, setGameState] = useState({});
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

  const { send, subscribe } = useStompConnection(game.wsPath, {
    onConnected: () => {
      setUserData((prev) => ({ ...prev, connected: true }));
      subscribe(`/${game.key}/${params.roomId}`, onMessageReceived);
      userJoin();
    },
  });

  useEffect(() => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    setUser(fetchedUser);
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = () => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    const roomId = params.roomId;

    game.roomService.getRoomGame(roomId, fetchedUser.username).then((fetchedGame) => {
      setGameState(fetchedGame);
      GameStatsService.getGameStatsId(fetchedGame.id).then((gameStats) => {
        checkImage(fetchedGame.numberTries);
        checkStats(gameStats.gameResult);
      });
    });

    game.roomService
      .getCurrentGameAlphabet(roomId, fetchedUser.username)
      .then((currentLetters) => {
        setCurrentLetters(currentLetters);
      });

    game.roomService.getUsedLetters(roomId, fetchedUser.username).then(
      (usedLetters) => {
        setUsedLetters(usedLetters);
      }
    );
  };

  const updateGame = (letter) => {
    const fetchedUser = AuthenticationService.getCurrentUser();

    game.roomService
      .updateGame(params.roomId, fetchedUser.username, letter)
      .then(() => {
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

  const userJoin = () => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    send(`/app/message/${game.key}/${params.roomId}`, {
      senderName: fetchedUser.userId,
      status: "JOIN",
    });
  };

  const onMessageReceived = (payload) => {
    const payloadData = JSON.parse(payload.body);
    setPublicChats((prev) => [...prev, payloadData]);
    checkGame(payloadData);
  };

  const sendValue = (letter) => {
    send(`/app/message/${game.key}/${params.roomId}`, {
      userId: user.userId,
      senderName: user.username,
      message: letter,
      status: "MESSAGE",
    });
    setUserData((prev) => ({ ...prev, message: "" }));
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
                  <h3>Number tries remaining: {gameState.numberTries}</h3>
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
              {gameState.hiddenWord && (
                <Col>
                  <Row className="rowWord">
                    <h2 id="titleId" align="center">
                      Hangman Game
                    </h2>
                    <h3 className="hiddenWord" align="center">
                      {gameState.hiddenWord.split("").join(" ")}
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
        <ResultPopup
          result="lost"
          show={loserPopup}
          homePath={game.homeRoute}
          word={gameState.currentWord}
        />
      )}
      {winnerPopup && (
        <ResultPopup
          result="won"
          show={winnerPopup}
          homePath={game.homeRoute}
          word={gameState.currentWord}
        />
      )}
      {drawPopup && (
        <ResultPopup
          result="draw"
          show={drawPopup}
          homePath={game.homeRoute}
          word={gameState.currentWord}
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
