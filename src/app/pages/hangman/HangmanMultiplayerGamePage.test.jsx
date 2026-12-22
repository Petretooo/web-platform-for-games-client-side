import { vi } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import HangmanMultiplayerGamePage from "./HangmanMultiplayerGamePage";

const mockSend = vi.fn();
const mockGetRoomGame = vi.fn();
const mockGetCurrentGameAlphabet = vi.fn();
const mockGetUsedLetters = vi.fn();
const mockUpdateGame = vi.fn();

let capturedOnConnected;
let subscribeHandler;

vi.mock("react-router-dom", () => ({
  useParams: () => ({ roomId: "room-1" }),
}));

vi.mock("../../components/AppNavbar", () => ({ default: function MockAppNavbar() { return <div data-testid="navbar" />; } }));
vi.mock("../../components/popup/ResultPopup", () => ({ default: function MockResultPopup() { return null; } }));
vi.mock("../../components/popup/hangman/ChatPopup", () => ({ default: function MockChatPopup() { return null; } }));
vi.mock("../../services/GameStatsService", () => ({
  __esModule: true,
  default: { getGameStatsId: () => Promise.resolve({ gameResult: "ONGOING" }) },
}));
vi.mock("../../services/AuthenticationService", () => ({
  __esModule: true,
  default: { getCurrentUser: () => ({ userId: "me", username: "alice" }) },
}));
vi.mock("../../hooks/useStompConnection", () => ({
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
vi.mock("../../config/games", () => ({
  GAMES: {
    hangman: {
      key: "hangman",
      wsPath: "/hangman-ws",
      homeRoute: "/hangman",
      roomService: {
        getRoomGame: (...args) => mockGetRoomGame(...args),
        getCurrentGameAlphabet: (...args) => mockGetCurrentGameAlphabet(...args),
        getUsedLetters: (...args) => mockGetUsedLetters(...args),
        updateGame: (...args) => mockUpdateGame(...args),
      },
    },
  },
}));

const game = (numberTries) => ({
  id: "game-1",
  numberTries,
  hiddenWord: "CAT",
  currentWord: "___",
});

const receive = (payload) => {
  act(() => {
    subscribeHandler({ body: JSON.stringify(payload) });
  });
};

beforeEach(() => {
  vi.clearAllMocks();
  capturedOnConnected = undefined;
  subscribeHandler = undefined;
  mockGetRoomGame.mockResolvedValue(game(5));
  mockGetCurrentGameAlphabet.mockResolvedValue(["A", "B", "C"]);
  mockGetUsedLetters.mockResolvedValue([]);
  mockUpdateGame.mockResolvedValue({});
});

test("FE-06: a guess applies via REST first, then sends the WS outcome check", async () => {
  render(<HangmanMultiplayerGamePage />);
  act(() => capturedOnConnected());
  await screen.findByText("Number tries remaining: 5");

  fireEvent.click(screen.getByRole("button", { name: "A" }));

  await waitFor(() => expect(mockSend).toHaveBeenCalled());
  expect(mockUpdateGame).toHaveBeenCalledWith("room-1", "alice", "A");
  expect(mockSend).toHaveBeenCalledWith("/app/message/hangman/room-1", {
    userId: "me",
    senderName: "alice",
    message: "A",
    status: "MESSAGE",
  });
});

test("FE-06: a double-click while a guess is in flight sends only one guess", async () => {
  let resolveUpdate;
  mockUpdateGame.mockImplementation(() => new Promise((resolve) => {
    resolveUpdate = resolve;
  }));
  render(<HangmanMultiplayerGamePage />);
  act(() => capturedOnConnected());
  await screen.findByText("Number tries remaining: 5");

  const buttonA = screen.getByRole("button", { name: "A" });
  fireEvent.click(buttonA);
  fireEvent.click(buttonA);

  expect(mockUpdateGame).toHaveBeenCalledTimes(1);
  // Only the JOIN from onConnected so far — no MESSAGE for the pending guess.
  expect(mockSend).not.toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ status: "MESSAGE" }),
  );

  await act(async () => {
    resolveUpdate({});
  });
  await waitFor(() =>
    expect(mockSend).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ status: "MESSAGE", message: "A" }),
    ),
  );
});

test("FE-06: a WS broadcast refreshes the canonical snapshot", async () => {
  mockGetRoomGame.mockResolvedValueOnce(game(5)).mockResolvedValueOnce(game(4));
  mockGetUsedLetters.mockResolvedValueOnce([]).mockResolvedValueOnce(["B"]);
  render(<HangmanMultiplayerGamePage />);
  act(() => capturedOnConnected());
  await screen.findByText("Number tries remaining: 5");

  receive({ userOutOfTriesId: "someone-else" });

  expect(await screen.findByText("Number tries remaining: 4")).toBeInTheDocument();
  expect(screen.getByText("Used letters: B")).toBeInTheDocument();
});
