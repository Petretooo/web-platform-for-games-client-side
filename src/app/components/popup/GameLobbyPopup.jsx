import { useEffect, useRef, useState } from "react";
import { Alert, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { errorMessage } from "../../services/apiError";
import { playerId, playerUsername } from "../../utils/roomPlayers";
import { useStompConnection } from "../../hooks/useStompConnection";
import "../../css/components/popup.css";
import { lobbyMessageDestination, lobbyTopicDestination } from "../../constants/websocket";
import { multiplayerRoomRoute } from "../../constants/routes";

// One lobby popup for every game, driven by the per-game config entry
// (see config/games.js): the room service, WebSocket destinations and the
// room route all derive from `game`.
/**
 * @param {{
 *   game: object,
 *   room: object,
 *   setRoom: (room: object) => void,
 *   user: object,
 *   showLobby?: boolean,
 *   setShowLobby: (open: boolean) => void,
 *   setShowModal: (open: boolean) => void,
 *   onLobbyClosed?: () => void,
 * }} props
 */
const GameLobbyPopup = ({
  game,
  room,
  setRoom,
  user,
  showLobby = false,
  setShowLobby,
  setShowModal,
  onLobbyClosed,
}) => {
  const navigate = useNavigate();
  const countdownStartedRef = useRef(false);
  const joinedRoomIdRef = useRef(null);

  const [isReady, setIsReady] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(7);
  const [opponentName, setOpponentName] = useState("");
  const [opponentStatus, setOpponentStatus] = useState("");
  const [joinError, setJoinError] = useState("");
  const { send, subscribe } = useStompConnection(game.wsPath, {
    onConnected: () => {
      subscribe(lobbyTopicDestination(game.key, room.gameRoomId), handleBroadcast);
      joinLobby();
    },
  });

  useEffect(() => {
    // Join once per room: setRoom() below replaces `room`, which must not
    // re-trigger the join.
    if (joinedRoomIdRef.current === room.gameRoomId) {
      return;
    }
    joinedRoomIdRef.current = room.gameRoomId;
    game.roomService
      .joinRoom(room.gameRoomId, user.userId)
      .then((res) => {
        setRoom(res);
        // The join response is the authoritative room: seed the opponent
        // from it instead of waiting for the first lobby broadcast
        // (FE-05). Broadcasts still update the name/status afterwards.
        const opponent =
          playerId(res.firstUser) === user.userId ? res.secondUser : res.firstUser;
        const opponentName = playerUsername(opponent);
        if (opponentName) {
          setOpponentName(opponentName);
        }
      })
      .catch((err) => {
        setJoinError(errorMessage(err, "Could not join the room."));
      });
    setShowModal(false);
  }, [game, room.gameRoomId, user.userId, setRoom, setShowModal]);

  const bothReady = opponentStatus === "READY" && Boolean(opponentName) && isReady;

  useEffect(() => {
    if (!bothReady || countdownStartedRef.current) {
      return;
    }
    countdownStartedRef.current = true;
    const interval = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          navigate(multiplayerRoomRoute(game.key, room.gameRoomId));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [bothReady, game.key, navigate, room.gameRoomId]);

  const joinLobby = () => {
    send(lobbyMessageDestination(game.key, room.gameRoomId), {
      senderUsername: user.username,
      senderStatus: "JOIN",
    });
  };

  const handleBroadcast = (payload) => {
    const broadcast = JSON.parse(payload.body);

    if (broadcast.senderUsername !== user.username) {
      setOpponentName(broadcast.senderUsername);
      setOpponentStatus(broadcast.senderStatus);
    }
  };

  const sendLobbyMessage = (status) => {
    send(lobbyMessageDestination(game.key, room.gameRoomId), {
      senderUsername: user.username,
      senderStatus: status,
    });
  };

  const closeLobby = () => {
    if (room.firstUser != null && room.secondUser != null) {
      game.roomService
        .leaveRoom(room.gameRoomId, user.userId)
        .then((res) => {
          setRoom(res);
        })
        .catch((err) => {
          setJoinError(errorMessage(err, "Could not leave the room."));
        })
        .finally(() => {
          if (onLobbyClosed) {
            onLobbyClosed();
          }
        });
    } else if (onLobbyClosed) {
      onLobbyClosed();
    }
    setShowLobby(false);
  };

  const markReady = () => {
    sendLobbyMessage("READY");
    setIsReady(true);
  };

  return (
    <>
      <Modal show={showLobby} onHide={closeLobby} backdrop="static" keyboard={false}>
        <Modal.Header closeButton>
          <Modal.Title>Room name: {room.gameRoomName}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {joinError && (
            <Alert variant="danger" role="alert">
              {joinError}
            </Alert>
          )}
          {user.username}
          <button
            className="pop-up-buttons lobby"
            onClick={markReady}
            disabled={isReady}
          >
            Ready
          </button>
          {opponentName && opponentStatus && (
            <h5>
              {opponentName} - {opponentStatus}
            </h5>
          )}
        </Modal.Body>
        <Modal.Footer>
          {bothReady && <h6>The game is about to start after {countdownSeconds} seconds.</h6>}
          <button className="pop-up-buttons" onClick={closeLobby}>
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </>
  );
};

export default GameLobbyPopup;
