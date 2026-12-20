import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import { Container, Row, Col, InputGroupButtonDropdown } from "reactstrap";
import DotsAndBoxesGame from "./DotsAndBoxesGame";
import { over } from "stompjs";
import SockJS from "sockjs-client";

import AppNavbar from "../../components/AppNavbar";
import MultiplayerGameLost from "../../components/popup/dotsandboxes/MultiplayerGameLost";
import MultiplayerGameWon from "../../components/popup/dotsandboxes/MultiplayerGameWon";
import MultiplayerGameDraw from "../../components/popup/dotsandboxes/MultiplayerGameDraw";
import ChatRoom from "../../components/ChatRoom";

import AuthenticationService from "../../services/AuthenticationService";
import DotsAndBoxesGameRoomService from "../../services/DotsAndBoxesGameRoomService";
import getWsUrl from "../../services/WebSocketUrl";

import "../../css/dotsAndBoxesGame.css";

const DotsAndBoxesMultiplayerGamePage = () => {
  const stompClientRef = useRef(null);
  const [renderHistory, setRenderHistyory] = useState([Array(9).fill(null)][0]);

  const [disableBoard, setDisableBoard] = useState(false);
  const [winnerPopup, setWinnerPopup] = useState(false);
  const [loserPopup, setLoserPopup] = useState(false);
  const [drawPopup, setDrawPop] = useState(false);

  const [grid, setGrid] = useState([]);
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
    DotsAndBoxesGameRoomService.getRoomGame(roomId).then((gameDetailsDto) => {
      setGrid([]);
      setGame(gameDetailsDto);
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
    if (stompClientRef.current) {
      var chatMessage = {
        senderId: fetchedUser.userId,
        message: position,
        status: "MESSAGE",
      };
      stompClientRef.current.send(
        `/app/message/dotsandboxes/${params.roomId}`,
        {},
        JSON.stringify(chatMessage)
      );
      setUserData((prev) => ({ ...prev, message: "" }));
    }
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

  const connect = (userId) => {
    if (stompClientRef.current) {
      return;
    }
    let Sock = new SockJS(getWsUrl("/dotsandboxes-ws"));
    stompClientRef.current = over(Sock);
    stompClientRef.current.connect({}, () => onConnected(params.roomId, userId), onError);
  };

  const onConnected = (userId) => {
    setUserData((prev) => ({ ...prev, connected: true }));
    stompClientRef.current.subscribe(`/dotsandboxes/${params.roomId}`, onMessageReceived);
    userJoin(userId);
  };

  const userJoin = (userId) => {
    var chatMessage = {
      senderId: userId,
      status: "JOIN",
    };
    stompClientRef.current.send(
      `/app/message/dotsandboxes/${params.roomId}`,
      {},
      JSON.stringify(chatMessage)
    );
  };

  const onMessageReceived = (payload) => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    var payloadData = JSON.parse(payload.body);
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

      {loserPopup && <MultiplayerGameLost showGameLostPopup={loserPopup} />}
      {winnerPopup && <MultiplayerGameWon showGameWinnerPopup={winnerPopup} />}
      {drawPopup && <MultiplayerGameDraw showGameDrawPopup={drawPopup} />}
    </>
  );
};

export default DotsAndBoxesMultiplayerGamePage;
