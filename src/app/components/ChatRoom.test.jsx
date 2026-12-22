import { vi } from "vitest";
import React from "react";
import { render, screen, act } from "@testing-library/react";
import ChatRoom from "./ChatRoom";

let capturedOnConnected;
let subscribeHandler;
const mockSend = vi.fn();

vi.mock("../hooks/useStompConnection", () => ({
  useStompConnection: (wsPath, options) => {
    capturedOnConnected = options.onConnected;
    return {
      send: mockSend,
      subscribe: (destination, handler) => {
        subscribeHandler = handler;
      },
      connected: true,
    };
  },
}));

const broadcast = (discussion) => {
  act(() => {
    subscribeHandler({ body: JSON.stringify(discussion) });
  });
};

const msg = (senderName, message) => ({ senderName, message, date: "2026-12-21T10:00:00Z" });

beforeEach(() => {
  vi.clearAllMocks();
  capturedOnConnected = undefined;
  subscribeHandler = undefined;
});

test("CHAT-01: JOIN snapshot then two MESSAGE deltas keep both messages visible", () => {
  render(<ChatRoom username="alice" roomId="room-1" />);
  act(() => capturedOnConnected());

  broadcast({ status: "JOIN", messages: [msg("bob", "earlier")] });
  expect(screen.getByText("earlier")).toBeInTheDocument();

  broadcast({ status: "MESSAGE", messages: [msg("alice", "first")] });
  broadcast({ status: "MESSAGE", messages: [msg("bob", "second")] });

  expect(screen.getByText("earlier")).toBeInTheDocument();
  expect(screen.getByText("first")).toBeInTheDocument();
  expect(screen.getByText("second")).toBeInTheDocument();
});

test("CHAT-01: rejoin replaces history with the new snapshot", () => {
  render(<ChatRoom username="alice" roomId="room-1" />);
  act(() => capturedOnConnected());

  broadcast({ status: "MESSAGE", messages: [msg("alice", "stale")] });
  broadcast({ status: "JOIN", messages: [msg("bob", "fresh")] });

  expect(screen.queryByText("stale")).not.toBeInTheDocument();
  expect(screen.getByText("fresh")).toBeInTheDocument();
});

test("CHAT-01: malformed payloads never blank the history", () => {
  render(<ChatRoom username="alice" roomId="room-1" />);
  act(() => capturedOnConnected());

  broadcast({ status: "MESSAGE", messages: [msg("alice", "kept")] });
  act(() => {
    subscribeHandler({ body: "{not json" });
  });
  broadcast({ status: "MESSAGE", messages: "not-an-array" });

  expect(screen.getByText("kept")).toBeInTheDocument();
});

test("CHAT-03: LEAVE preserves the history", () => {
  render(<ChatRoom username="alice" roomId="room-1" />);
  act(() => capturedOnConnected());

  broadcast({ status: "MESSAGE", messages: [msg("alice", "kept")] });
  broadcast({ status: "LEAVE", messages: [] });

  expect(screen.getByText("kept")).toBeInTheDocument();
});
