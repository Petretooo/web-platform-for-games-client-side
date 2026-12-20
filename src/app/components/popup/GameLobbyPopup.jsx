import React, { useEffect, useRef, useState } from "react";
import PropTypes from "prop-types";
import { Modal } from "react-bootstrap";
import { useHistory } from "react-router-dom";
import { useStompConnection } from "../../hooks/useStompConnection";
import "../../css/components/popup.css";
import { lobbyMessageDestination, lobbyTopicDestination } from "../../constants/websocket";
import { multiplayerRoomRoute } from "../../constants/routes";

// One lobby popup for every game, driven by the per-game config entry
// (see config/games.js): the room service, WebSocket destinations and the
// room route all derive from `game`.
const GameLobbyPopup = ({ game, room, setRoom, user, showLobby, setShowLobby, setShowModal }) => {
  const history = useHistory();
  const startedRef = useRef(false);
  const joinedRoomIdRef = useRef(null);

  const [disabledButton, setDisabledButton] = useState(false);
  const [seconds, setSeconds] = useState(7);
  const [userReady, setUserReady] = useState(false);
  const [otherUser, setOtherUser] = useState("");
  const [otherStatus, setOtherStatus] = useState("");
  const { send, subscribe } = useStompConnection(game.wsPath, {
    onConnected: () => {
      subscribe(lobbyTopicDestination(game.key, room.gameRoomId), onMessageReceived);
      userJoin();
    },
  });

  useEffect(() => {
    // Join once per room: setRoom() below replaces `room`, which must not
    // re-trigger the join.
    if (joinedRoomIdRef.current === room.gameRoomId) {
      return;
    }
    joinedRoomIdRef.current = room.gameRoomId;
    game.roomService.joinGameRoom(room.gameRoomId, user.userId).then((res) => {
      setRoom(res);
    });
    setShowModal(false);
  }, [game, room.gameRoomId, user.userId, setRoom, setShowModal]);

  const userJoin = () => {
    send(lobbyMessageDestination(game.key, room.gameRoomId), {
      senderUsername: user.username,
      senderStatus: "JOIN",
    });
  };

  const onMessageReceived = (payload) => {
    const payloadData = JSON.parse(payload.body);

    if (payloadData.senderUsername !== user.username) {
      setOtherUser(payloadData.senderUsername);
      setOtherStatus(payloadData.senderStatus);
    }
  };

  const sendValue = (status) => {
    send(lobbyMessageDestination(game.key, room.gameRoomId), {
      senderUsername: user.username,
      senderStatus: status,
    });
  };

  const handleCloseLobby = () => {
    if (room.firstUser != null && room.secondUser != null) {
      game.roomService.leaveGameRoom(room.gameRoomId, user.userId).then((res) => {
        setRoom(res);
      });
    }
    setShowLobby(false);
  };

  const handleReady = () => {
    sendValue("READY");
    setUserReady(true);
    setDisabledButton(true);
  };

  const startGame = () => {
    if (startedRef.current) {
      return;
    }
    startedRef.current = true;
    const interval = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          history.push(multiplayerRoomRoute(game.key, room.gameRoomId));
          return 0;
        }
        return prev - 1;
      });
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
      <Modal show={showLobby} onHide={handleCloseLobby} backdrop="static" keyboard={false}>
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
          {checkToStart() && <h6>The game is about to start after {seconds} seconds.</h6>}
          <button className="pop-up-buttons" onClick={handleCloseLobby}>
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

GameLobbyPopup.propTypes = {
  game: PropTypes.object.isRequired,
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
