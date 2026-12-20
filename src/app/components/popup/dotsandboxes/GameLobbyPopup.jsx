import React, { useEffect, useState, useRef } from "react";
import PropTypes from "prop-types";
import { Button, Modal } from "react-bootstrap";
import { over } from "stompjs";
import SockJS from "sockjs-client";
import { useHistory } from "react-router-dom";

import DotsAndBoxesGameRoomService from "../../../services/DotsAndBoxesGameRoomService";
import getWsUrl from "../../../services/WebSocketUrl";

import "../../../css/popup.css";

const GameLobbyPopup = ({
  room,
  setRoom,
  user,
  showLobby,
  setShowLobby,
  setShowModal,
}) => {
  const stompClientRef = useRef(null);
  const history = useHistory();

  const [disabledButton, setDisabledButton] = useState(false);
  const [seconds, setSeconds] = useState(7);
  const [userReady, setUserReady] = useState(false);
  const [otherUser, setOtherUser] = useState("");
  const [otherStatus, setOtherStatus] = useState("");
  const [userData, setUserData] = useState({
    senderUsername: "",
    senderStatus: "",
    firstUserUsername: "",
    secondUserUsername: "",
    firstUserStatus: "",
    secondUserStatus: "",
    connected: false,
  });

  useEffect(() => {
    DotsAndBoxesGameRoomService.joinGameRoom(room.gameRoomId, user.userId).then(
      (res) => setRoom(res)
    );
    setShowModal(false);
    connect();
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

  const connect = () => {
    if (stompClientRef.current) {
      return;
    }
    let Sock = new SockJS(getWsUrl("/dotsandboxes-ws"));
    stompClientRef.current = over(Sock);
    stompClientRef.current.connect({}, () => onConnected(room.gameRoomId), onError);
  };

  const onConnected = () => {
    setUserData((prev) => ({ ...prev, connected: true }));
    stompClientRef.current.subscribe(
      `/dotsandboxes/public/lobby/${room.gameRoomId}`,
      onMessageReceived
    );
    userJoin();
  };

  const userJoin = () => {
    var chatMessage = {
      senderUsername: user.username,
      senderStatus: "JOIN",
    };
    stompClientRef.current.send(
      `/app/message/dotsandboxes/lobby/${room.gameRoomId}`,
      {},
      JSON.stringify(chatMessage)
    );
  };

  const onMessageReceived = (payload) => {
    var payloadData = JSON.parse(payload.body);

    if (payloadData.senderUsername !== user.username) {
      setOtherUser(payloadData.senderUsername);
      setOtherStatus(payloadData.senderStatus);
    }
  };

  const sendValue = (status) => {
    if (stompClientRef.current) {
      var chatMessage = {
        senderUsername: user.username,
        senderStatus: status,
      };
      stompClientRef.current.send(
        `/app/message/dotsandboxes/lobby/${room.gameRoomId}`,
        {},
        JSON.stringify(chatMessage)
      );
      setUserData((prev) => ({ ...prev, senderStatus: "" }));
    }
  };

  const onError = (err) => {
    console.error("STOMP connection error:", err);
  };

  const handleCloseLobby = () => {
    if (room.firstUser != null && room.secondUser != null) {
      DotsAndBoxesGameRoomService.leaveGameRoom(
        room.gameRoomId,
        user.userId
      ).then((res) => setRoom(res));
    }
    setShowLobby(false);
  };

  const handleReady = () => {
    sendValue("READY");
    setUserReady(true);
    setDisabledButton(true);
  };

  const startGame = () => {
    setInterval(() => {
      if (seconds === 0) {
        history.push(`/dotsandboxes/multiplayer/room/${room.gameRoomId}`);
      }
      setSeconds(seconds - 1);
    }, 1000);
  };

  const checkToStart = () => {
    const check = otherStatus === "READY" && otherUser && userReady;
    if (check) {
      startGame();
    }
    return check;
  };

  return (
    <>
      <Modal
        show={showLobby}
        onHide={handleCloseLobby}
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header closeButton>
          <Modal.Title>Room name: {room.gameRoomName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {user.username}
          <button
            className="pop-up-buttons lobby"
            variant="secondary"
            onClick={handleReady}
            disabled={disabledButton}
          >
            Ready
          </button>
          {otherUser && otherStatus && (
            <h5>
              {otherUser} - {otherStatus}
            </h5>
          )}
        </Modal.Body>
        <Modal.Footer>
          {checkToStart() && (
            <h6>The game is about to start after {seconds} seconds.</h6>
          )}
          <button className="pop-up-buttons" onClick={handleCloseLobby}>
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

GameLobbyPopup.propTypes = {
  room: PropTypes.object,
  setRoom: PropTypes.func,
  user: PropTypes.object,
  showLobby: PropTypes.bool,
  setShowLobby: PropTypes.func,
  setShowModal: PropTypes.func,
};

GameLobbyPopup.defaultProps = {
  showLobby: false,
};

export default GameLobbyPopup;
