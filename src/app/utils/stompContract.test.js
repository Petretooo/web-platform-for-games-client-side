import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CHAT_MAX_MESSAGE_LENGTH,
  LOBBY_STATUSES,
  MAX_SEND_PAYLOAD_BYTES,
  ROOM_STATUSES,
  STOMP_PROTOCOL_VERSION,
  parseBroadcast,
} from "./stompContract";
import {
  WS_PATHS,
  chatMessageDestination,
  chatTopicDestination,
  gameMessageDestination,
  gameTopicDestination,
  lobbyMessageDestination,
  lobbyTopicDestination,
  wsPathFor,
} from "../constants/websocket";

// RT-01: the shared contract fixtures (backend docs/stomp-contract/
// fixtures.json) are the single source of truth both sides' tests validate
// against. Reading the file directly (as apiTypes.test.js does) keeps the
// frontend and backend from drifting apart silently.
const here = dirname(fileURLToPath(import.meta.url));
const fixtures = JSON.parse(
  readFileSync(
    join(
      here,
      "..",
      "..",
      "..",
      "..",
      "web-platform-for-games-server-microservices",
      "docs",
      "stomp-contract",
      "fixtures.json",
    ),
    "utf8",
  ),
);

const concrete = (destination) =>
  destination.replace("{gameRoomId}", "room-1").replace("{roomId}", "room-1");

test("fixtures match the shared contract constants", () => {
  expect(fixtures.protocolVersion).toBe(STOMP_PROTOCOL_VERSION);
  expect(fixtures.statuses.room).toEqual(ROOM_STATUSES);
  expect(fixtures.statuses.lobby).toEqual(LOBBY_STATUSES);
  expect(fixtures.limits.maxSendPayloadBytes).toBe(MAX_SEND_PAYLOAD_BYTES);
  expect(fixtures.limits.chatMaxMessageLength).toBe(CHAT_MAX_MESSAGE_LENGTH);
});

test("fixtures match the destination helpers and endpoints", () => {
  for (const [key, service] of Object.entries(fixtures.services)) {
    if (key === "chat") {
      expect(service.endpoint).toBe(WS_PATHS.CHAT);
      expect(service.sendDestinations.map(concrete)).toEqual([chatMessageDestination("room-1")]);
      expect(service.subscribeDestinations.map(concrete)).toEqual([chatTopicDestination("room-1")]);
    } else {
      expect(service.endpoint).toBe(wsPathFor(key));
      expect(service.sendDestinations.map(concrete)).toEqual([
        gameMessageDestination(key, "room-1"),
        lobbyMessageDestination(key, "room-1"),
      ]);
      expect(service.subscribeDestinations.map(concrete)).toEqual([
        gameTopicDestination(key, "room-1"),
        lobbyTopicDestination(key, "room-1"),
      ]);
    }
  }
});

test("fixture payloads parse as supported broadcasts", () => {
  for (const service of Object.values(fixtures.services)) {
    for (const payload of Object.values(service.inbound)) {
      expect(
        parseBroadcast({ body: JSON.stringify(payload) }, { statuses: ROOM_STATUSES }),
      ).not.toBeNull();
    }
    for (const payload of Object.values(service.broadcast)) {
      expect(
        parseBroadcast({ body: JSON.stringify(payload) }, { statuses: ROOM_STATUSES }),
      ).not.toBeNull();
    }
  }
  // Lobby fixtures carry senderStatus, not status.
  expect(
    parseBroadcast(
      { body: JSON.stringify(fixtures.services.hangman.inbound.lobby) },
      { lobby: true },
    ),
  ).not.toBeNull();
});

test("unknown event types are dropped safely", () => {
  const frame = (body) => ({ body: JSON.stringify(body) });
  // Unknown room status.
  expect(
    parseBroadcast(frame({ status: "TELEPORT", message: "a" }), { statuses: ROOM_STATUSES }),
  ).toBeNull();
  // Unknown lobby status.
  expect(parseBroadcast(frame({ senderStatus: "SPECTATE" }), { lobby: true })).toBeNull();
  // Unsupported protocol version.
  expect(
    parseBroadcast(frame({ version: 2, status: "MESSAGE" }), { statuses: ROOM_STATUSES }),
  ).toBeNull();
  // Malformed / non-object payloads.
  expect(parseBroadcast({ body: "{not json" }, { statuses: ROOM_STATUSES })).toBeNull();
  expect(parseBroadcast({ body: "null" }, { statuses: ROOM_STATUSES })).toBeNull();
  expect(parseBroadcast({ body: "[1,2]" }, { statuses: ROOM_STATUSES })).toBeNull();
  expect(parseBroadcast(null, { statuses: ROOM_STATUSES })).toBeNull();
});

test("unknown fields and version 1 payloads are accepted", () => {
  const payload = {
    version: 1,
    sequence: 7,
    actor: "alice",
    futureField: true,
    status: "MESSAGE",
    message: "a",
  };
  expect(parseBroadcast({ body: JSON.stringify(payload) }, { statuses: ROOM_STATUSES })).toEqual(
    payload,
  );
  // Payloads without a version field are version 1.
  expect(
    parseBroadcast({ body: JSON.stringify({ status: "MESSAGE" }) }, { statuses: ROOM_STATUSES }),
  ).toEqual({
    status: "MESSAGE",
  });
});
