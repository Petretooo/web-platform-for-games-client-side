import { vi } from "vitest";
import React from "react";
import { render, screen, act, fireEvent, waitFor } from "@testing-library/react";
import TicTacToeMultiplayerGamePage from "./TicTacToeMultiplayerGamePage";
import { AuthProvider } from "../../context/AuthContext";

let capturedOnConnected;
let subscribeHandler;

vi.mock("react-router-dom", () => ({
  useParams: () => ({ roomId: "room-1" }),
  Link: ({ to, children }) => <a href={to}>{children}</a>,
}));

vi.mock("../../components/AppNavbar", () => ({
  default: function MockAppNavbar() {
    return <div data-testid="navbar" />;
  },
}));
vi.mock("../../components/ChatRoom", () => ({
  default: function MockChatRoom() {
    return <div data-testid="chat" />;
  },
}));
vi.mock("./Board", () => ({
  default: function MockBoard({ squares, onClick }) {
    return (
      <div data-testid="board">
        {JSON.stringify(squares)}
        <button type="button" onClick={() => onClick(0)}>
          square-0
        </button>
      </div>
    );
  },
}));

const mockSend = vi.fn();
const mockGetRoomGame = vi.fn();
const mockGetRoomById = vi.fn();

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

vi.mock("../../services/AuthenticationService", () => ({
  __esModule: true,
  default: {
    getCurrentUser: () => ({ userId: "me", username: "alice" }),
  },
}));

vi.mock("../../config/games", () => ({
  GAMES: {
    tictactoe: {
      key: "tictactoe",
      wsPath: "/tictactoe-ws",
      homeRoute: "/tictactoe",
      roomService: {
        getRoomGame: (...args) => mockGetRoomGame(...args),
        getRoomById: (...args) => mockGetRoomById(...args),
      },
    },
  },
}));

const receive = (payload) => {
  act(() => {
    subscribeHandler({ body: JSON.stringify(payload) });
  });
};

beforeEach(() => {
  vi.clearAllMocks();
  capturedOnConnected = undefined;
  subscribeHandler = undefined;
  mockGetRoomGame.mockResolvedValue({});
  mockGetRoomById.mockResolvedValue(null);
});

test("FE-02: a win shows exactly one outcome popup (won)", () => {
  render(
    <AuthProvider>
      <TicTacToeMultiplayerGamePage />
    </AuthProvider>,
  );
  act(() => capturedOnConnected());

  receive({
    squares: ["X", null, null, null, null, null, null, null, null],
    senderId: "me",
    winnerId: "me",
    loserId: "opponent",
  });

  expect(screen.getByText("You won!")).toBeInTheDocument();
  expect(screen.queryByText("You lose!")).not.toBeInTheDocument();
  expect(screen.queryByText("The game is draw!")).not.toBeInTheDocument();
});

test("FE-02: a draw shows exactly one outcome popup (draw)", () => {
  render(
    <AuthProvider>
      <TicTacToeMultiplayerGamePage />
    </AuthProvider>,
  );
  act(() => capturedOnConnected());

  receive({
    squares: ["X", "O", "X", "X", "O", "O", "O", "X", "X"],
    senderId: "opponent",
    isDraw: true,
  });

  expect(screen.getByText("The game is draw!")).toBeInTheDocument();
  expect(screen.queryByText("You won!")).not.toBeInTheDocument();
  expect(screen.queryByText("You lose!")).not.toBeInTheDocument();
});

test("FE-02: a rejected move (tryAgain) shows no popup and keeps the board", () => {
  render(
    <AuthProvider>
      <TicTacToeMultiplayerGamePage />
    </AuthProvider>,
  );
  act(() => capturedOnConnected());

  receive({
    squares: ["X", null, null, null, null, null, null, null, null],
    senderId: "me",
    tryAgain: true,
  });

  expect(screen.queryByText("You won!")).not.toBeInTheDocument();
  expect(screen.queryByText("You lose!")).not.toBeInTheDocument();
  expect(screen.queryByText("The game is draw!")).not.toBeInTheDocument();
  expect(screen.getByTestId("board")).toHaveTextContent('"X"');
});

test("RT-03: connecting restores the authoritative board from a snapshot", async () => {
  mockGetRoomGame.mockResolvedValue({ board: "X........", gameVersion: 3, winnerUsername: null });
  mockGetRoomById.mockResolvedValue({ firstUser: "me", secondUser: "opponent" });
  render(
    <AuthProvider>
      <TicTacToeMultiplayerGamePage />
    </AuthProvider>,
  );

  act(() => capturedOnConnected());

  expect(await screen.findByText(/"X",null,null/)).toBeInTheDocument();
  expect(mockGetRoomGame).toHaveBeenCalledWith("room-1");
});

test("RT-03: a stale broadcast does not roll the board backward", async () => {
  mockGetRoomGame.mockResolvedValue({ board: "X........", gameVersion: 3, winnerUsername: null });
  mockGetRoomById.mockResolvedValue({ firstUser: "me", secondUser: "opponent" });
  render(
    <AuthProvider>
      <TicTacToeMultiplayerGamePage />
    </AuthProvider>,
  );
  act(() => capturedOnConnected());
  await screen.findByText(/"X",null,null/);

  receive({
    squares: ["O", "O", "O", null, null, null, null, null, null],
    senderId: "opponent",
    gameVersion: 2,
  });
  expect(screen.getByTestId("board")).toHaveTextContent('"X",null,null');
  expect(screen.getByTestId("board")).not.toHaveTextContent('"O"');

  receive({
    squares: ["X", "O", null, null, null, null, null, null, null],
    senderId: "opponent",
    gameVersion: 4,
  });
  expect(screen.getByTestId("board")).toHaveTextContent('"X","O",null');
});

test("RT-03: a move is blocked while a resync snapshot is in flight", async () => {
  let resolveSnapshot;
  mockGetRoomGame.mockImplementation(
    () =>
      new Promise((resolve) => {
        resolveSnapshot = resolve;
      }),
  );
  render(
    <AuthProvider>
      <TicTacToeMultiplayerGamePage />
    </AuthProvider>,
  );
  act(() => capturedOnConnected());

  fireEvent.click(screen.getByRole("button", { name: "square-0" }));
  expect(mockSend).not.toHaveBeenCalledWith(
    expect.anything(),
    expect.objectContaining({ status: "MESSAGE" }),
  );

  await act(async () => {
    resolveSnapshot({ board: ".........", gameVersion: 1, winnerUsername: null });
  });
  await waitFor(() => expect(mockGetRoomGame).toHaveBeenCalledTimes(1));
});

test("FE-02: malformed payloads never blank the board", () => {
  render(
    <AuthProvider>
      <TicTacToeMultiplayerGamePage />
    </AuthProvider>,
  );
  act(() => capturedOnConnected());

  receive({ squares: ["X", null, null, null, null, null, null, null, null], senderId: "me" });
  act(() => {
    subscribeHandler({ body: "{not json" });
  });

  expect(screen.getByTestId("board")).toHaveTextContent('"X"');
  expect(screen.queryByText("You won!")).not.toBeInTheDocument();
});
