// Single source of truth for backend API paths. Services build URLs from
// these instead of repeating string literals; per-game bases derive from
// the game slug (see config/games.js).

export const API = {
  AUTH_SIGNIN: "/api/auth/signin",
  AUTH_SIGNUP: "/api/auth/signup",
  USERS: "/api/v1/users",
  USERS_AUTH: "/api/v1/users/auth",
  WORDS: "/api/v1/words",
  RANK_TOP_TEN: "/api/v1/rank/topTen",
  RANK_TOP_MONTH: "/api/v1/rank/topMonth",
  STATS: "/api/v1/stats",
  GAME_STATS: "/api/v1/game/stats",
  ALPHABET: "/api/v1/alphabet",
  TEST_ALL: "/api/test/all",
  TEST_USER: "/api/test/user",
  TEST_PM: "/api/test/pm",
  TEST_ADMIN: "/api/test/admin",
};

export const multiplayerApi = (gameKey) => `/api/v1/multiplayer/${gameKey}`;

export const gamesApi = (gameKey) => `/api/v1/games/${gameKey}`;

export const alphabetApi = (id) => `${API.ALPHABET}/${id}`;

export default API;
