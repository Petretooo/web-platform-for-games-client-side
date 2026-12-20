import hangmanImage from "../img/hangman.jpg";
import tictactoeImage from "../img/tictactoe.jpeg";
import dotsAndBoxesImage from "../img/dotAndBoxes.png";
import { createGameRoomService } from "../services/gameRoomServiceFactory";
import { createGameService } from "../services/gameServiceFactory";
import { gamesApi, multiplayerApi } from "../constants/api";
import { gameHomeRoute } from "../constants/routes";
import { wsPathFor } from "../constants/websocket";

// Single source of truth for the three games. Popups, room pages and the
// multiplayer game pages take a `game` entry from here instead of
// hard-coding routes, WebSocket paths, API bases or images per copy.
// Routes, API bases and WebSocket paths all derive from the game slug
// via constants/, so a new game is one entry here.
//
//   key        - short slug used in WebSocket destinations
//                (e.g. /app/message/hangman/..., /hangman/<roomId>)
//   homeRoute  - the game's home page (also the result popups' back link)
//   wsPath     - SockJS endpoint for the game's multiplayer service
//   baseApi    - multiplayer room API base (room service)
//   gameApi    - single-player game API base (game service)
//   image/alt  - room-list thumbnail
//   roomService / gameService - built once from the factories above
const defineGame = ({ key, name, image, alt, hangmanExtras = false }) => ({
  key,
  name,
  homeRoute: gameHomeRoute(key),
  wsPath: wsPathFor(key),
  baseApi: multiplayerApi(key),
  gameApi: gamesApi(key),
  image,
  alt,
  roomService: createGameRoomService(multiplayerApi(key), {
    hangmanExtras,
  }),
  gameService: createGameService(gamesApi(key), { hangmanExtras }),
});

export const GAMES = {
  hangman: defineGame({
    key: "hangman",
    name: "Hangman",
    image: hangmanImage,
    alt: "Hangman game",
    hangmanExtras: true,
  }),
  tictactoe: defineGame({
    key: "tictactoe",
    name: "Tic-Tac-Toe",
    image: tictactoeImage,
    alt: "Tic-Tac-Toe game",
  }),
  dotsandboxes: defineGame({
    key: "dotsandboxes",
    name: "Dots and Boxes",
    image: dotsAndBoxesImage,
    alt: "Dots and Boxes game",
  }),
};

export const GAME_KEYS = Object.keys(GAMES);

export default GAMES;
