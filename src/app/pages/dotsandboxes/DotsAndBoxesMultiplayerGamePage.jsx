import React, { useCallback, useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import AppNavbar from "../../components/AppNavbar";
import ResultPopup from "../../components/popup/ResultPopup";
import ChatRoom from "../../components/ChatRoom";
import { useStompConnection } from "../../hooks/useStompConnection";
import { GAMES } from "../../config/games";
import { gameMessageDestination, gameTopicDestination } from "../../constants/websocket";
import AuthenticationService from "../../services/AuthenticationService";
import "../../css/games/dotsandboxes/dotsAndBoxesGame.css";

const game = GAMES.dotsandboxes;

const DotsAndBoxesMultiplayerGamePage = () => {
  const [renderHistory, setRenderHistyory] = useState([Array(9).fill(null)][0]);

  const [disableBoard, setDisableBoard] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPop] = useState(false);

  const [grid, setGrid] = useState([]);
  const [gameState, setGameState] = useState({});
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
      subscribe(gameTopicDestination(game.key, params.roomId), onMessageReceived);
      userJoin();
    },
  });

  useEffect(() => {
    setUser(AuthenticationService.getCurrentUser());
    fetchData();
  }, [fetchData]);

  const fetchData = useCallback(() => {
    game.roomService.getRoomGame(params.roomId).then((gameDetailsDto) => {
      setGrid([]);
      setGameState(gameDetailsDto);
      drawGrid(gameDetailsDto);
    });
  }, [params.roomId, drawGrid]);

  const drawGrid = useCallback(
    (gameDetailsDto) => {
      let createdGird = [];

      let boxDetails = gameDetailsDto.boxDetails;

      let edges = gameDetailsDto.edges;

      let gameSize = gameDetailsDto.gameSize;

      let ids = 0;
      let boxId = 0;
      let lineId = 0;
      const offset = 60;
      const sx = window.innerWidth / 2 - (gameSize * offset) / 2;
      const sy = offset * 2.5;
      for (let row = 0; row < gameSize; row++) {
        for (let col = 0; col < gameSize; col++) {
          var x = sx + col * offset;
          var y = sy + row * offset;
          createdGird.push(
            <>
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
                  data-line-1={`${edges[lineId].fromDot}`}
                  data-line-2={`${edges[lineId++].toDot}`}
                  onClick={handleClick}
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
                  data-line-1={`${edges[lineId].fromDot}`}
                  data-line-2={`${edges[lineId++].toDot}`}
                  onClick={handleClick}
                />
              )}
              <div
                className="dot"
                style={{ zIndex: col, left: `${x - 5}px`, top: `${y - 5}px` }}
                data-box={ids}
              />
            </>,
          );
          ids++;
        }
      }
      setGrid(createdGird);
    },
    [handleClick],
  );

  const handleClick = useCallback(
    (i) => {
      let active = i.target.dataset.active;
      let fromDot = i.target.dataset["line-1"];
      let toDot = i.target.dataset["line-2"];

      if (active === "true") {
        sendValue(`${fromDot}-${toDot}`);
      }
    },
    [sendValue],
  );

  const sendValue = useCallback(
    (position) => {
      const fetchedUser = AuthenticationService.getCurrentUser();
      send(gameMessageDestination(game.key, params.roomId), {
        senderId: fetchedUser.userId,
        message: position,
        status: "MESSAGE",
      });
      setUserData((prev) => ({ ...prev, message: "" }));
    },
    [params.roomId, send],
  );

  const checkGame = (payloadData) => {
    // setRenderHistyory(payloadData.squares);

    drawGrid(payloadData.gameDetails);

    const fetchedUser = AuthenticationService.getCurrentUser();

    if (payloadData.senderId === fetchedUser.userId) {
      if (payloadData.tryAgain === true) {
        setDisableBoard(false);
      } else {
        setDisableBoard(true);
      }
    } else {
      if (payloadData.tryAgain === true) {
        setDisableBoard(true);
      } else {
        setDisableBoard(false);
      }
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

  const userJoin = () => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    send(gameMessageDestination(game.key, params.roomId), {
      senderId: fetchedUser.userId,
      status: "JOIN",
    });
  };

  const onMessageReceived = (payload) => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    const payloadData = JSON.parse(payload.body);
    publicChats.push(payloadData);
    setPublicChats([...publicChats]);
    if (payloadData.gameDetails === null) {
      if (payloadData.senderId === fetchedUser.userId) {
        setDisableBoard(false);
      } else {
        setDisableBoard(true);
      }
    } else {
      checkGame(payloadData);
    }
  };

  return (
    <>
      <AppNavbar />
      {user.username && (
        <Container>
          <Row>
            <Col>
              {/* <div className="gridUnlocked">{grid}</div> */}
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
      )}

      {loserPopup && <ResultPopup result="lost" show={loserPopup} homePath={game.homeRoute} />}
      {winnerPopup && <ResultPopup result="won" show={winnerPopup} homePath={game.homeRoute} />}
      {drawPopup && <ResultPopup result="draw" show={drawPopup} homePath={game.homeRoute} />}
    </>
  );
};

export default DotsAndBoxesMultiplayerGamePage;
