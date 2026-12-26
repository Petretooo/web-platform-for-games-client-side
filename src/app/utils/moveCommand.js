// GAME-14: command IDs and game versions for multiplayer moves.
//
// Every move carries a client-generated `moveId` (idempotency key) and the
// authoritative `expectedVersion` it was played against. The server stores
// the result of the first submission of a moveId, so a retry returns the
// same result instead of applying the move twice; a move played against a
// stale version is rejected with the current version, which the client
// adopts as its new expectedVersion (resync) instead of overwriting newer
// state.

let fallbackCounter = 0;

/**
 * Generates a unique idempotency key for one move submission.
 *
 * @returns {string} a unique move id
 */
export const newMoveId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  fallbackCounter += 1;
  return `move-${Date.now()}-${fallbackCounter}-${Math.random().toString(36).slice(2)}`;
};

/**
 * Builds the GAME-14 fields for one move payload.
 *
 * @param {number|null} expectedVersion the last authoritative version seen,
 *   or null when no versioned broadcast has been received yet
 * @returns {{moveId: string, expectedVersion: number|null}} the command fields
 */
export const moveCommandFields = (expectedVersion) => ({
  moveId: newMoveId(),
  expectedVersion: Number.isInteger(expectedVersion) ? expectedVersion : null,
});

/**
 * Adopts the authoritative version carried by a broadcast, when present.
 *
 * @param {object} broadcast the parsed broadcast payload (the game
 *   version travels as `gameVersion`, never `version`, which RT-01
 *   reserves for the protocol envelope)
 * @param {number|null} currentVersion the version tracked so far
 * @returns {number|null} the broadcast version, or the current one when the
 *   broadcast carries no integer version
 */
export const versionFromBroadcast = (broadcast, currentVersion) =>
  broadcast && Number.isInteger(broadcast.gameVersion) ? broadcast.gameVersion : currentVersion;

/**
 * Whether a broadcast is older than the authoritative version already
 * applied (RT-03). A missing, duplicate or out-of-order frame must never
 * roll the UI backward, so pages drop stale broadcasts entirely instead of
 * applying them. Broadcasts without an integer `gameVersion` (e.g. the
 * JOIN acknowledgement) are never stale.
 *
 * @param {object} broadcast the parsed broadcast payload
 * @param {number|null} currentVersion the version tracked so far
 * @returns {boolean} true when the broadcast predates the tracked version
 */
export const isStaleBroadcast = (broadcast, currentVersion) =>
  Boolean(
    broadcast &&
      Number.isInteger(broadcast.gameVersion) &&
      Number.isInteger(currentVersion) &&
      broadcast.gameVersion < currentVersion,
  );
