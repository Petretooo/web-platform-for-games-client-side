// Single source of truth for SockJS endpoints and STOMP destinations.
// The SockJS endpoint for a game is /<gameKey>-ws; destinations are
// /app/message/<gameKey>/... for sends and /<gameKey>/... for subscribes.

export const WS_PATHS = {
  CHAT: "/chat-ws",
};

export const wsPathFor = (gameKey) => `/${gameKey}-ws`;

// Sends (broker prefix /app/message).
export const gameMessageDestination = (gameKey, roomId) =>
  `/app/message/${gameKey}/${roomId}`;

export const lobbyMessageDestination = (gameKey, roomId) =>
  `/app/message/${gameKey}/lobby/${roomId}`;

export const chatMessageDestination = (roomId) => `/app/message/${roomId}`;

// Subscribes (topic prefix, no /app/message).
export const gameTopicDestination = (gameKey, roomId) =>
  `/${gameKey}/${roomId}`;

export const lobbyTopicDestination = (gameKey, roomId) =>
  `/${gameKey}/public/lobby/${roomId}`;

export const chatTopicDestination = (roomId) => `/chatroom/${roomId}`;

export default WS_PATHS;
