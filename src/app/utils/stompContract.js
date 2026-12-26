// The STOMP protocol contract shared with the backend (RT-01): the payload
// version, status vocabularies and size limits every client and server must
// agree on. The human-readable contract lives in the backend's
// docs/STOMP-PROTOCOL-CONTRACT.md and the machine-readable fixtures in
// docs/stomp-contract/fixtures.json; stompContract.test.js validates this
// module against those fixtures, so the two sides cannot drift apart.
//
// Version 1 keeps the existing wire shapes: payloads are bare DTOs, not
// wrapped in an envelope. The `version`, `sequence` and `actor` fields are
// reserved for a future envelope; until then they are optional, unknown
// fields are ignored, and a payload carrying a `version` other than
// STOMP_PROTOCOL_VERSION is dropped by parseBroadcast instead of being
// applied. RT-03 restores state on reconnect via REST snapshots guarded by
// the GAME-14 `gameVersion`, not via an envelope.

export const STOMP_PROTOCOL_VERSION = 1;

// Room-message statuses carried in a payload's `status` field.
export const ROOM_STATUSES = ["JOIN", "MESSAGE", "LEAVE"];

// Lobby statuses carried in a lobby payload's `senderStatus` field.
export const LOBBY_STATUSES = ["JOIN", "READY"];

// Maximum STOMP SEND payload in bytes (SEC-13), enforced server-side by
// StompChannelInterceptor; chat text is additionally capped at 500
// characters by the chat service (CHAT-05).
export const MAX_SEND_PAYLOAD_BYTES = 16_384;
export const CHAT_MAX_MESSAGE_LENGTH = 500;

// Parses one STOMP broadcast frame and returns its payload, or null when the
// payload must be dropped safely: malformed JSON, a non-object payload, a
// `version` other than the contract version, or a `status` / `senderStatus`
// outside the vocabulary for this kind of payload. Unknown extra fields
// (future envelope fields such as `sequence` or `actor`) are ignored, never
// a reason to reject. Callers must keep their current state when this
// returns null.
export function parseBroadcast(payload, { statuses = null, lobby = false } = {}) {
  let broadcast;
  try {
    broadcast = JSON.parse(payload?.body);
  } catch {
    return null;
  }
  if (!broadcast || typeof broadcast !== "object" || Array.isArray(broadcast)) {
    return null;
  }
  if (broadcast.version !== undefined && broadcast.version !== STOMP_PROTOCOL_VERSION) {
    return null;
  }
  if (statuses && broadcast.status !== undefined && !statuses.includes(broadcast.status)) {
    return null;
  }
  if (
    lobby &&
    broadcast.senderStatus !== undefined &&
    !LOBBY_STATUSES.includes(broadcast.senderStatus)
  ) {
    return null;
  }
  // GAME-13: the authoritative slot statuses in a lobby broadcast must also
  // be in the lobby vocabulary; an unknown one drops the whole broadcast.
  if (
    lobby &&
    ((broadcast.firstUserStatus != null && !LOBBY_STATUSES.includes(broadcast.firstUserStatus)) ||
      (broadcast.secondUserStatus != null && !LOBBY_STATUSES.includes(broadcast.secondUserStatus)))
  ) {
    return null;
  }
  return broadcast;
}

export default parseBroadcast;
