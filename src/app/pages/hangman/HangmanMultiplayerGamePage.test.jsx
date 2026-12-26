import { vi } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import HangmanMultiplayerGamePage from "./HangmanMultiplayerGamePage";
import { AuthProvider } from "../../context/AuthContext";

const mockSend = vi.fn();
const mockGetRoomGame = vi.fn();
const mockGetAlphabet = vi.fn();
const mockGetUsedLetters = vi.fn();
const mockGetRoomById = vi.fn();
const mockSubmitMove = vi.fn();

let capturedOnConnected;
let subscribeHandler;

vi.mock("react-router-dom", () => ({
  useParams: () => ({ roomId: "room-1" }),
}));

vi.mock("../../components/AppNavbar", () => ({
  default: function MockAppNavbar() {
    return <div data-testid="navbar" />;
  },
}));
vi.mock("../../components/popup/ResultPopup", () => ({
  default: function MockResultPopup() {
    return null;
  },
}));
vi.mock("../../components/popup/ChatPopup", () => ({
  default: function MockChatPopup() {
    return null;
  },
}));
vi.mock("../../services/GameStatsService", () => ({
  __esModule: true,
  default: { getGameStats: () => Promise.resolve({ gameResult: "ONGOING" }) },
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
      status: "connected",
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
        getAlphabet: (...args) => mockGetAlphabet(...args),
        getUsedLetters: (...args) => mockGetUsedLetters(...args),
        getRoomById: (...args) => mockGetRoomById(...args),
        submitMove: (...args) => mockSubmitMove(...args),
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
  mockGetAlphabet.mockResolvedValue(["A", "B", "C"]);
  mockGetUsedLetters.mockResolvedValue([]);
  mockGetRoomById.mockResolvedValue(null);
  mockSubmitMove.mockResolvedValue({});
});

test("FE-06: a guess applies via REST first, then sends the WS outcome check", async () => {
  render(
    <AuthProvider>
      <HangmanMultiplayerGamePage />
    </AuthProvider>,
  );
  act(() => capturedOnConnected());
  await screen.findByText("Number tries remaining: 5");

  fireEvent.click(screen.getByRole("button", { name: "A" }));

  await waitFor(() => expect(mockSend).toHaveBeenCalled());
  expect(mockSubmitMove).toHaveBeenCalledWith("room-1", "alice", "A");
  // GAME-14: the WS outcome check carries a moveId and the last known version
  // (null until a versioned broadcast arrives).
  expect(mockSend).toHaveBeenCalledWith(
    "/app/message/hangman/room-1",
    expect.objectContaining({
      userId: "me",
      senderName: "alice",
      message: "A",
      status: "MESSAGE",
      expectedVersion: null,
    }),
  );
  const sentPayload = mockSend.mock.calls.at(-1)[1];
  expect(typeof sentPayload.moveId).toBe("string");
  expect(sentPayload.moveId.length).toBeGreaterThan(0);
});

test("GAME-14: a versioned broadcast becomes the expectedVersion of the next guess", async () => {
  render(
    <AuthProvider>
      <HangmanMultiplayerGamePage />
    </AuthProvider>,
  );
  act(() => capturedOnConnected());
  await screen.findByText("Number tries remaining: 5");

  receive({ userOutOfTriesId: "someone-else", gameVersion: 6 });
  // RT-03: the broadcast triggers a resync; let it settle before guessing.
  await waitFor(() => expect(mockGetRoomGame).toHaveBeenCalledTimes(3));
  await act(async () => {});

  fireEvent.click(screen.getByRole("button", { name: "A" }));

  await waitFor(() =>
    expect(mockSend).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ status: "MESSAGE", message: "A", expectedVersion: 6 }),
    ),
  );
});

test("FE-06: a double-click while a guess is in flight sends only one guess", async () => {
  let resolveUpdate;
  mockSubmitMove.mockImplementation(
    () =>
      new Promise((resolve) => {
        resolveUpdate = resolve;
      }),
  );
  render(
    <AuthProvider>
      <HangmanMultiplayerGamePage />
    </AuthProvider>,
  );
  act(() => capturedOnConnected());
  await screen.findByText("Number tries remaining: 5");

  const buttonA = screen.getByRole("button", { name: "A" });
  fireEvent.click(buttonA);
  fireEvent.click(buttonA);

  expect(mockSubmitMove).toHaveBeenCalledTimes(1);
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

test("RT-03: connecting restores the authoritative snapshot", async () => {
  mockGetRoomGame.mockResolvedValueOnce(game(5)).mockResolvedValueOnce(game(3));
  render(
    <AuthProvider>
      <HangmanMultiplayerGamePage />
    </AuthProvider>,
  );
  await screen.findByText("Number tries remaining: 5");

  act(() => capturedOnConnected());

  expect(await screen.findByText("Number tries remaining: 3")).toBeInTheDocument();
  expect(mockGetRoomGame).toHaveBeenCalledTimes(2);
});

test("RT-03: a stale broadcast does not roll the UI backward", async () => {
  render(
    <AuthProvider>
      <HangmanMultiplayerGamePage />
    </AuthProvider>,
  );
  act(() => capturedOnConnected());
  await screen.findByText("Number tries remaining: 5");

  receive({ userOutOfTriesId: "someone-else", gameVersion: 6 });
  await waitFor(() => expect(mockGetRoomGame).toHaveBeenCalledTimes(3));

  // An older frame arriving late must be dropped, not applied: the tracked
  // version stays 6, so the next guess still plays against version 6.
  receive({ userOutOfTriesId: "someone-else", gameVersion: 3 });
  await waitFor(() => expect(mockGetRoomGame).toHaveBeenCalledTimes(4));
  await act(async () => {});

  fireEvent.click(screen.getByRole("button", { name: "A" }));
  await waitFor(() =>
    expect(mockSend).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ status: "MESSAGE", message: "A", expectedVersion: 6 }),
    ),
  );
});

test("RT-03: a guess is blocked while a resync snapshot is in flight", async () => {
  render(
    <AuthProvider>
      <HangmanMultiplayerGamePage />
    </AuthProvider>,
  );
  await screen.findByText("Number tries remaining: 5");

  let resolveSnapshot;
  mockGetRoomGame.mockImplementation(
    () =>
      new Promise((resolve) => {
        resolveSnapshot = resolve;
      }),
  );
  act(() => capturedOnConnected());

  fireEvent.click(screen.getByRole("button", { name: "A" }));
  expect(mockSubmitMove).not.toHaveBeenCalled();

  await act(async () => {
    resolveSnapshot(game(5));
  });
  await waitFor(() => expect(mockGetRoomGame).toHaveBeenCalledTimes(2));
});

test("FE-06: a WS broadcast refreshes the canonical snapshot", async () => {
  // Mount load, RT-03 connect resync, then the broadcast-triggered refresh.
  mockGetRoomGame
    .mockResolvedValueOnce(game(5))
    .mockResolvedValueOnce(game(5))
    .mockResolvedValueOnce(game(4));
  mockGetUsedLetters
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce(["B"]);
  render(
    <AuthProvider>
      <HangmanMultiplayerGamePage />
    </AuthProvider>,
  );
  act(() => capturedOnConnected());
  await screen.findByText("Number tries remaining: 5");

  receive({ userOutOfTriesId: "someone-else" });

  expect(await screen.findByText("Number tries remaining: 4")).toBeInTheDocument();
  expect(screen.getByText("Used letters: B")).toBeInTheDocument();
});
