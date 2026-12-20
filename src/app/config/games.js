import hangmanImage from "../img/hangman.jpg";
import tictactoeImage from "../img/tictactoe.jpeg";
import dotsAndBoxesImage from "../img/dotAndBoxes.png";
import { createGameRoomService } from "../services/gameRoomServiceFactory";
import { createGameService } from "../services/gameServiceFactory";

// Single source of truth for the three games. Popups, room pages and the
// multiplayer game pages take a `game` entry from here instead of
// hard-coding routes, WebSocket paths, API bases or images per copy.
//
//   key        - short slug used in WebSocket destinations
//                (e.g. /app/message/hangman/..., /hangman/<roomId>)
//   homeRoute  - the game's home page (also the result popups' back link)
//   wsPath     - SockJS endpoint for the game's multiplayer service
//   baseApi    - multiplayer room API base (room service)
//   gameApi    - single-player game API base (game service)
//   image/alt  - room-list thumbnail
//   roomService / gameService - built once from the factories above
export const GAMES = {
  hangman: {
    key: "hangman",
    name: "Hangman",
    homeRoute: "/hangman",
    wsPath: "/hangman-ws",
    baseApi: "/api/v1/multiplayer/hangman",
    gameApi: "/api/v1/games/hangman",
    image: hangmanImage,
    alt: "Hangman game",
    roomService: createGameRoomService("/api/v1/multiplayer/hangman", {
      hangmanExtras: true,
    }),
    gameService: createGameService("/api/v1/games/hangman", {
      hangmanExtras: true,
    }),
  },
  tictactoe: {
    key: "tictactoe",
    name: "Tic-Tac-Toe",
    homeRoute: "/tictactoe",
    wsPath: "/tictactoe-ws",
    baseApi: "/api/v1/multiplayer/tictactoe",
    gameApi: "/api/v1/games/tictactoe",
    image: tictactoeImage,
    alt: "Tic-Tac-Toe game",
    roomService: createGameRoomService("/api/v1/multiplayer/tictactoe"),
    gameService: createGameService("/api/v1/games/tictactoe"),
  },
  dotsandboxes: {
    key: "dotsandboxes",
    name: "Dots and Boxes",
    homeRoute: "/dotsandboxes",
    wsPath: "/dotsandboxes-ws",
    baseApi: "/api/v1/multiplayer/dotsandboxes",
    gameApi: "/api/v1/games/dotsandboxes",
    image: dotsAndBoxesImage,
    alt: "Dots and Boxes game",
    roomService: createGameRoomService("/api/v1/multiplayer/dotsandboxes"),
    gameService: createGameService("/api/v1/games/dotsandboxes"),
  },
};

export const GAME_KEYS = Object.keys(GAMES);

export default GAMES;
