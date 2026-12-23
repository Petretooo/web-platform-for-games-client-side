import { vi } from "vitest";
import React from "react";
import { render, screen, act, fireEvent } from "@testing-library/react";
import ChatRoom, { MAX_MESSAGE_LENGTH } from "./ChatRoom";

let capturedOnConnected;
let capturedOnError;
let subscribeHandler;
const mockSend = vi.fn();

vi.mock("../hooks/useStompConnection", () => ({
  useStompConnection: (wsPath, options) => {
    capturedOnConnected = options.onConnected;
    capturedOnError = options.onError;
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
  capturedOnError = undefined;
  subscribeHandler = undefined;
});

const typeDraft = (text) => {
  fireEvent.change(screen.getByPlaceholderText("enter the message"), {
    target: { value: text },
  });
};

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

test("CHAT-05: blank draft does not send and the send button stays disabled", () => {
  render(<ChatRoom username="alice" roomId="room-1" />);
  act(() => capturedOnConnected());

  expect(screen.getByRole("button", { name: "send" })).toBeDisabled();
  typeDraft("   ");
  expect(screen.getByRole("button", { name: "send" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "send" }));
  expect(mockSend).not.toHaveBeenCalledWith(
    expect.stringContaining("/message/"),
    expect.objectContaining({ status: "MESSAGE" }),
  );
});

test("CHAT-05: Enter sends the trimmed message and clears the draft", () => {
  render(<ChatRoom username="alice" roomId="room-1" />);
  act(() => capturedOnConnected());

  typeDraft("  hello there  ");
  fireEvent.keyDown(screen.getByPlaceholderText("enter the message"), { key: "Enter" });

  expect(mockSend).toHaveBeenCalledWith(
    expect.stringContaining("/message/room-1"),
    expect.objectContaining({ status: "MESSAGE", message: "hello there" }),
  );
  expect(screen.getByPlaceholderText("enter the message")).toHaveValue("");
});

test("CHAT-05: messages over the maximum length are blocked", () => {
  render(<ChatRoom username="alice" roomId="room-1" />);
  act(() => capturedOnConnected());

  typeDraft("x".repeat(MAX_MESSAGE_LENGTH + 1));
  expect(screen.getByRole("button", { name: "send" })).toBeDisabled();
});

test("CHAT-05: a STOMP error frame surfaces as a send error", () => {
  render(<ChatRoom username="alice" roomId="room-1" />);
  act(() => capturedOnConnected());

  act(() => capturedOnError({ message: "Chat message must not be blank" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Chat message must not be blank");
});

test("CHAT-03: LEAVE preserves the history", () => {
  render(<ChatRoom username="alice" roomId="room-1" />);
  act(() => capturedOnConnected());

  broadcast({ status: "MESSAGE", messages: [msg("alice", "kept")] });
  broadcast({ status: "LEAVE", messages: [] });

  expect(screen.getByText("kept")).toBeInTheDocument();
});
