// localStorage keys used across the app. Keep the raw strings here only;
// read/write through utils/storage.js.

// The signed-in user is deliberately absent: the access token lives only
// in memory (authSession, SEC-09), never in persistent browser storage.
export const STORAGE_KEYS = {
  HOME_SELECTED_GAME: "home-selected-game",
};

export default STORAGE_KEYS;
