// Single source of truth for client-side routes. App.jsx builds its route
// table from these, and components navigate / link with them instead of
// repeating string literals.

export const ROUTES = {
  HOME: "/home",
  ROOT: "/",
  STATS: "/stats",
  PROFILE: "/profile",
  ADMIN: "/admin",
  SIGNIN: "/signin",
  SIGNUP: "/signup",
  HANGMAN: "/hangman",
  WORDS: "/words",
  RANK: "/rank",
  CHATROOM: "/chatroom",
};

// A game's home page is its slug: /hangman, /tictactoe, /dotsandboxes.
export const gameHomeRoute = (gameKey) => `/${gameKey}`;

export const multiplayerRoute = (gameKey) => `/${gameKey}/multiplayer`;

export const multiplayerRoomRoute = (gameKey, roomId) =>
  `/${gameKey}/multiplayer/room/${roomId}`;

export const gameRoute = (gameId) => `/games/${gameId}`;

export const wordsPageRoute = (page) => `/words?page=${page}`;

export default ROUTES;
