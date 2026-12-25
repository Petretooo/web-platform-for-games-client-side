// The three room representations do not agree on how a player is
// described: hangman returns RoomUserDto objects ({ userId, ... }), while
// tic-tac-toe and dots-and-boxes return plain user-id strings. Every
// occupancy / membership decision in the room list and lobby goes through
// these helpers so the shape difference lives in exactly one place
// (FE-05: authoritative room state, one interpretation).

/**
 * The id of a room player, whatever shape the backend used.
 *
 * @param {string|{userId?: string}|null|undefined} player the player slot
 * @returns {string|null} the player id, or null when the slot is free
 */
export function playerId(player) {
  if (player == null) {
    return null;
  }
  return typeof player === "string" ? player : (player.userId ?? null);
}

/**
 * The display name of a room player, when the representation carries one.
 * Hangman room DTOs carry no username, so this is null there and the
 * lobby falls back to the WebSocket broadcast for the opponent's name.
 *
 * @param {string|{username?: string}|null|undefined} player the player slot
 * @returns {string|null} the username, or null when unknown
 */
export function playerUsername(player) {
  if (player == null || typeof player === "string") {
    return null;
  }
  return player.username ?? null;
}

/**
 * The occupancy of a room from its authoritative representation.
 *
 * @param {{firstUser?: *, secondUser?: *}} room the room as returned by the API
 * @returns {{firstUserId: string|null, secondUserId: string|null, isEmpty: boolean, isFull: boolean, isMember: (userId: string) => boolean}}
 */
export function roomOccupancy(room) {
  const firstUserId = playerId(room?.firstUser);
  const secondUserId = playerId(room?.secondUser);
  return {
    firstUserId,
    secondUserId,
    isEmpty: firstUserId == null && secondUserId == null,
    isFull: firstUserId != null && secondUserId != null,
    isMember: (userId) => userId != null && (userId === firstUserId || userId === secondUserId),
  };
}

/**
 * The lobby slots of a server lobby broadcast (GAME-13): the relay rebuilds
 * every broadcast from the persisted room, so the slot usernames/statuses are
 * authoritative and the sender fields are only the event that triggered it.
 *
 * @param {object} broadcast the parsed lobby broadcast
 * @returns {{username: string|null, status: string|null}[]} the first and second slots
 */
export function lobbySlots(broadcast) {
  return [
    {
      username: broadcast?.firstUserUsername ?? null,
      status: broadcast?.firstUserStatus ?? null,
    },
    {
      username: broadcast?.secondUserUsername ?? null,
      status: broadcast?.secondUserStatus ?? null,
    },
  ];
}

/**
 * The lobby slot of one player in a server broadcast, matched by username.
 *
 * @param {object} broadcast the parsed lobby broadcast
 * @param {string} username the player's username
 * @returns {{username: string|null, status: string|null}|null} the player's slot, or null
 */
export function lobbySlotFor(broadcast, username) {
  if (username == null) {
    return null;
  }
  return (
    lobbySlots(broadcast).find(
      (slot) => slot.username != null && slot.username.toLowerCase() === username.toLowerCase(),
    ) ?? null
  );
}

/**
 * The opponent's lobby slot in a server broadcast: the occupied slot that is
 * not the given player's.
 *
 * @param {object} broadcast the parsed lobby broadcast
 * @param {string} username the player's username
 * @returns {{username: string|null, status: string|null}|null} the opponent's slot, or null
 */
export function lobbyOpponentFor(broadcast, username) {
  return (
    lobbySlots(broadcast).find(
      (slot) =>
        slot.username != null &&
        (username == null || slot.username.toLowerCase() !== username.toLowerCase()),
    ) ?? null
  );
}

export default roomOccupancy;
