import React from "react";
import PropTypes from "prop-types";
import { Container, Row } from "reactstrap";
import AppNavbar from "../components/AppNavbar";
import GameRoomJoinPopup from "../components/popup/GameRoomJoinPopup";
import GameApologizePopup from "../components/popup/GameApologizePopup";
import CreateRoomPopup from "../components/popup/CreateRoomPopup";
import GameLobbyPopup from "../components/popup/GameLobbyPopup";
import { useGameRoom } from "../hooks/useGameRoom";
import "../css/pages/MultiplayerRoomPage.css";

// One room-list page for every game, driven by the per-game config entry
// (see config/games.js): the room service, popups and thumbnail all come
// from `game` via useGameRoom and the shared popups.
const MultiplayerRoomPage = ({ game }) => {
  const {
    user,
    gameRooms,
    gameRoom,
    setGameRoom,
    showModal,
    setShowModal,
    showLobbyPopup,
    setShowLobbyPopup,
    showCreateRoomPopup,
    setShowCreateRoomPopup,
    showApologizeModal,
    setShowApologizeModal,
    joinUser,
    createGameRoom,
    addGameRoom,
  } = useGameRoom(game);

  return (
    <div>
      <AppNavbar />
      <Container>
        <Row className="rowButtonCreateRoom">
          <button
            id="addGame"
            className="btn btn-lg btn-secondary"
            type="button"
            onClick={() => createGameRoom()}
          >
            <p className="button-plus">+</p>
          </button>
        </Row>
        <Row className="rowRooms">
          {gameRooms &&
            gameRooms.map((room) => (
              <label htmlFor="s1" id="slide1" key={room.gameRoomId}>
                <h6 className="gameRoomTitle">{room.gameRoomName}</h6>
                <img
                  className="room"
                  src={game.image}
                  height="100%"
                  width="100%"
                  alt={game.alt}
                  defaultValue={"idGame"}
                  onClick={() => joinUser(room)}
                />
              </label>
            ))}
        </Row>
      </Container>
      {showModal && gameRoom && (
        <GameRoomJoinPopup
          room={gameRoom}
          setRoom={setGameRoom}
          user={user}
          showModal={showModal}
          setShowModal={setShowModal}
          setShowLobbyPopup={setShowLobbyPopup}
          setShowApoligizeModel={setShowApologizeModal}
        />
      )}
      {showApologizeModal && (
        <GameApologizePopup
          setShowModal={setShowModal}
          showApologizeModal={showApologizeModal}
          setShowApologizeModal={setShowApologizeModal}
        />
      )}
      {showCreateRoomPopup && (
        <CreateRoomPopup
          game={game}
          showCreateRoomPopup={showCreateRoomPopup}
          setShowCreateRoomPopup={setShowCreateRoomPopup}
          onRoomCreated={addGameRoom}
        />
      )}
      {showLobbyPopup && gameRoom && (
        <GameLobbyPopup
          game={game}
          room={gameRoom}
          setRoom={setGameRoom}
          user={user}
          showLobby={showLobbyPopup}
          setShowLobby={setShowLobbyPopup}
          setShowModal={setShowModal}
        />
      )}
    </div>
  );
};

MultiplayerRoomPage.propTypes = {
  game: PropTypes.object.isRequired,
};

export default MultiplayerRoomPage;
