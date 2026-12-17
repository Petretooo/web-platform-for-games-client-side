import React, { useEffect, useState } from "react";
import { Container, Row } from "reactstrap";
import AppNavbar from "../../components/AppNavbar";

import GameRoomJoinPopup from "../../components/popup/GameRoomJoinPopup";
import GameApologizePopup from "../../components/popup/GameApologizePopup";
import MultiplayerCreateRoomPopup from "../../components/popup/tictactoe/MultiplayerCreateRoomPopup";
import GameLobbyPopup from "../../components/popup/tictactoe/GameLobbyPopup";

import TicTacToeGameRoomService from "../../services/TicTacToeGameRoomService";
import AuthenticationService from "../../services/AuthenticationService";

import "../../css/TicTacToeMultiplayerRoomPage.css";
import tictactoe from "../../img/tictactoe.jpeg";

const TicTacToeMultiplayerRoomPage = () => {
  const [user, setuser] = useState({});
  const [gameRooms, setGameRooms] = useState([]);
  const [gameRoom, setGameRoom] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [showLobbyPopup, setShowLobbyPopup] = useState(false);
  const [showCreateRoomPopup, setCreateRoomPopup] = useState(false);
  const [showApoligizeModal, setShowApoligizeModel] = useState(false);

  useEffect(() => {
    const fetchedUser = AuthenticationService.getCurrentUser();
    setuser(fetchedUser);
    TicTacToeGameRoomService.getGameRoomsTicTacToe().then((res) =>
      setGameRooms(res)
    );
    console.log(gameRooms);
  }, []);

  function joinUser(room) {
    console.log(room);
    setGameRoom(room);
    setShowModal(true);
  }

  const createGameRoom = () => {
    setCreateRoomPopup(true);
  };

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
              <label htmlFor="s1" id="slide1">
                <h6 className="gameRoomTitle">{room.gameRoomName}</h6>
                <img
                  className="room"
                  src={tictactoe}
                  height="100%"
                  width="100%"
                  alt="Hangman game"
                  defaultValue={"idGame"}
                  onClick={() => joinUser(room)}
                />
              </label>
            ))}
        </Row>
      </Container>
      {showModal && (
        <GameRoomJoinPopup
          room={gameRoom}
          setRoom={setGameRoom}
          user={user}
          showModal={showModal}
          setShowModal={setShowModal}
          setShowLobbyPopup={setShowLobbyPopup}
          setShowApoligizeModel={setShowApoligizeModel}
        />
      )}
      {showApoligizeModal && (
        <GameApologizePopup
          setShowModal={setShowModal}
          showApologizeModal={showApoligizeModal}
          setShowApologizeModal={setShowApoligizeModel}
        />
      )}
      {showCreateRoomPopup && (
        <MultiplayerCreateRoomPopup
          showCreateRoomPopup={showCreateRoomPopup}
          setShowCreateRoomPopup={setCreateRoomPopup}
          gameRooms={gameRooms}
        />
      )}
      {showLobbyPopup && (
        <GameLobbyPopup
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

export default TicTacToeMultiplayerRoomPage;
