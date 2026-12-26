import { Container, Row } from "reactstrap";
import AppNavbar from "../../components/AppNavbar";
import GameRoomJoinPopup from "../../components/popup/GameRoomJoinPopup";
import GameApologizePopup from "../../components/popup/GameApologizePopup";
import CreateRoomPopup from "../../components/popup/CreateRoomPopup";
import GameLobbyPopup from "../../components/popup/GameLobbyPopup";
import { useGameRoom } from "../../hooks/useGameRoom";
import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";
import "../../css/pages/MultiplayerRoomPage.css";

// One room-list page for every game, driven by the per-game config entry
// (see config/games.js): the room service, popups and thumbnail all come
// from `game` via useGameRoom and the shared popups.
/**
 * @param {{ game: object }} props
 */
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
    selectRoom,
    openCreateRoomPopup,
    refreshRooms,
    isLoadingRooms,
    roomsError,
    reloadRooms,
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
            onClick={openCreateRoomPopup}
          >
            <p className="button-plus">+</p>
          </button>
        </Row>
        {isLoadingRooms ? (
          <LoadingState message="Loading game rooms…" />
        ) : roomsError ? (
          <ErrorState message={roomsError} onRetry={reloadRooms} />
        ) : (
          <Row className="rowRooms">
            {gameRooms &&
              gameRooms.map((room) => (
                <button
                  type="button"
                  className="room-card"
                  key={room.gameRoomId}
                  onClick={() => selectRoom(room)}
                >
                  <h6 className="gameRoomTitle">{room.gameRoomName}</h6>
                  <img
                    className="room"
                    src={game.image}
                    height="100%"
                    width="100%"
                    alt={game.alt}
                  />
                </button>
              ))}
          </Row>
        )}
      </Container>
      {showModal && gameRoom && (
        <GameRoomJoinPopup
          room={gameRoom}
          user={user}
          showModal={showModal}
          setShowModal={setShowModal}
          setShowLobbyPopup={setShowLobbyPopup}
          setShowApologizeModal={setShowApologizeModal}
        />
      )}
      {showApologizeModal && (
        <GameApologizePopup
          showApologizeModal={showApologizeModal}
          setShowApologizeModal={setShowApologizeModal}
        />
      )}
      {showCreateRoomPopup && (
        <CreateRoomPopup
          game={game}
          showCreateRoomPopup={showCreateRoomPopup}
          setShowCreateRoomPopup={setShowCreateRoomPopup}
          onRoomCreated={refreshRooms}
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
          onLobbyClosed={refreshRooms}
        />
      )}
    </div>
  );
};

export default MultiplayerRoomPage;
