import React from "react";
import { render, screen, act } from "@testing-library/react";
import TicTacToeMultiplayerGamePage from "./TicTacToeMultiplayerGamePage";

let capturedOnConnected;
let subscribeHandler;

jest.mock("react-router-dom", () => ({
  useParams: () => ({ roomId: "room-1" }),
  Link: ({ to, children }) => <a href={to}>{children}</a>,
}));

jest.mock("../../components/AppNavbar", () => () => <div data-testid="navbar" />);
jest.mock("../../components/ChatRoom", () => () => <div data-testid="chat" />);
jest.mock("./Board", () => ({ squares }) => (
  <div data-testid="board">{JSON.stringify(squares)}</div>
));

jest.mock("../../hooks/useStompConnection", () => ({
  useStompConnection: (wsPath, options) => {
    capturedOnConnected = options.onConnected;
    return {
      send: jest.fn(),
      subscribe: (destination, handler) => {
        subscribeHandler = handler;
      },
      connected: true,
    };
  },
}));

jest.mock("../../services/AuthenticationService", () => ({
  __esModule: true,
  default: {
    getCurrentUser: () => ({ userId: "me", username: "alice" }),
  },
}));

jest.mock("../../config/games", () => ({
  GAMES: {
    tictactoe: {
      key: "tictactoe",
      wsPath: "/tictactoe-ws",
      homeRoute: "/tictactoe",
      roomService: { getRoomGame: () => Promise.resolve({}) },
    },
  },
}));

const receive = (payload) => {
  act(() => {
    subscribeHandler({ body: JSON.stringify(payload) });
  });
};

beforeEach(() => {
  capturedOnConnected = undefined;
  subscribeHandler = undefined;
});

test("FE-02: a win shows exactly one outcome popup (won)", () => {
  render(<TicTacToeMultiplayerGamePage />);
  act(() => capturedOnConnected());

  receive({ squares: ["X", null, null, null, null, null, null, null, null], senderId: "me", winnerId: "me", loserId: "opponent" });

  expect(screen.getByText("You won!")).toBeInTheDocument();
  expect(screen.queryByText("You lose!")).not.toBeInTheDocument();
  expect(screen.queryByText("The game is draw!")).not.toBeInTheDocument();
});

test("FE-02: a draw shows exactly one outcome popup (draw)", () => {
  render(<TicTacToeMultiplayerGamePage />);
  act(() => capturedOnConnected());

  receive({ squares: ["X", "O", "X", "X", "O", "O", "O", "X", "X"], senderId: "opponent", isDraw: true });

  expect(screen.getByText("The game is draw!")).toBeInTheDocument();
  expect(screen.queryByText("You won!")).not.toBeInTheDocument();
  expect(screen.queryByText("You lose!")).not.toBeInTheDocument();
});

test("FE-02: a rejected move (tryAgain) shows no popup and keeps the board", () => {
  render(<TicTacToeMultiplayerGamePage />);
  act(() => capturedOnConnected());

  receive({ squares: ["X", null, null, null, null, null, null, null, null], senderId: "me", tryAgain: true });

  expect(screen.queryByText("You won!")).not.toBeInTheDocument();
  expect(screen.queryByText("You lose!")).not.toBeInTheDocument();
  expect(screen.queryByText("The game is draw!")).not.toBeInTheDocument();
  expect(screen.getByTestId("board")).toHaveTextContent('"X"');
});

test("FE-02: malformed payloads never blank the board", () => {
  render(<TicTacToeMultiplayerGamePage />);
  act(() => capturedOnConnected());

  receive({ squares: ["X", null, null, null, null, null, null, null, null], senderId: "me" });
  act(() => {
    subscribeHandler({ body: "{not json" });
  });

  expect(screen.getByTestId("board")).toHaveTextContent('"X"');
  expect(screen.queryByText("You won!")).not.toBeInTheDocument();
});
