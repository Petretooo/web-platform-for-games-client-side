import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import DotsAndBoxesGame from "./DotsAndBoxesGame";
import AppNavbar from "../../components/AppNavbar";
import ResultPopup from "../../components/popup/ResultPopup";
import ChatRoom from "../../components/ChatRoom";
import { useStompConnection } from "../../hooks/useStompConnection";
import { GAMES } from "../../config/games";
import AuthenticationService from "../../services/AuthenticationService";
import "../../css/dotsAndBoxesGame.css";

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
    const roomId = params.roomId;
    game.roomService.getRoomGame(roomId).then((gameDetailsDto) => {
      setGrid([]);
      setGameState(gameDetailsDto);
      drawGrid(gameDetailsDto);
    });
  };

  const drawGrid = (gameDetailsDto) => {
    let createdGird = [];

    let boxDetails = gameDetailsDto.boxDetails;

    let edges = gameDetailsDto.edges;

    let gameSize = gameDetailsDto.gameSize;

    var ids = 0;
    var boxId = 0;
    var lineId = 0;
    var offset = 60;
    var sx = (sx = window.innerWidth / 2 - (gameSize * offset) / 2),
      sy = offset * 2.5;
    for (var row = 0; row < gameSize; row++) {
      for (var col = 0; col < gameSize; col++) {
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
          </>
        );
        ids++;
      }
    }
    setGrid(createdGird);
  };

  const handleClick = (i) => {
    let active = i.target.dataset.active;
    let fromDot = i.target.dataset["line-1"];
    let toDot = i.target.dataset["line-2"];

    if (active === "true") {
      sendValue(`${fromDot}-${toDot}`);
    }
  };

  const sendValue = (position) => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    send(`/app/message/${game.key}/${params.roomId}`, {
      senderId: fetchedUser.userId,
      message: position,
      status: "MESSAGE",
    });
    setUserData((prev) => ({ ...prev, message: "" }));
  };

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
    send(`/app/message/${game.key}/${params.roomId}`, {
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

      {loserPopup && (
        <ResultPopup
          result="lost"
          show={loserPopup}
          homePath={game.homeRoute}
        />
      )}
      {winnerPopup && (
        <ResultPopup
          result="won"
          show={winnerPopup}
          homePath={game.homeRoute}
        />
      )}
      {drawPopup && (
        <ResultPopup
          result="draw"
          show={drawPopup}
          homePath={game.homeRoute}
        />
      )}
    </>
  );
};

export default DotsAndBoxesMultiplayerGamePage;
