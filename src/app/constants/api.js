// Single source of truth for backend API paths. Services build URLs from
// these instead of repeating string literals; per-game bases derive from
// the game slug (see config/games.js).

export const API = {
  AUTH_TOKENS: "/api/v1/auth/tokens",
  AUTH_REGISTRATIONS: "/api/v1/auth/registrations",
  AUTH_ME: "/api/v1/auth/me",
  USERS: "/api/v1/users",
  WORDS: "/api/v1/hangman/words",
  RANKINGS: "/api/v1/hangman/rankings",
  STATISTICS: "/api/v1/statistics",
  TEST_ALL: "/api/test/all",
  TEST_USER: "/api/test/user",
  TEST_PM: "/api/test/pm",
  TEST_ADMIN: "/api/test/admin",
};

// The backend addresses dots-and-boxes by its hyphenated slug; the
// frontend game key stays "dotsandboxes" for routes and WebSocket
// destinations.
const slugFor = (gameKey) => (gameKey === "dotsandboxes" ? "dots-and-boxes" : gameKey);

export const gamesApi = (gameKey) => `/api/v1/${slugFor(gameKey)}/games`;

export const roomsApi = (gameKey) => `/api/v1/${slugFor(gameKey)}/rooms`;

// Backwards-compatible alias for the room base.
export const multiplayerApi = roomsApi;

export default API;
