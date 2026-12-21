import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import HangmanSingleplayerGamePage from "./HangmanSingleplayerGamePage";

const mockGetGameById = jest.fn();
const mockGetCurrentGameAlphabet = jest.fn();
const mockGetUsedLetters = jest.fn();
const mockUpdateGame = jest.fn();

jest.mock("react-router-dom", () => ({
  useParams: () => ({ gameId: "42" }),
}));

jest.mock("../../components/AppNavbar", () => () => <div data-testid="navbar" />);
jest.mock("../../components/popup/ResultPopup", () => () => null);
jest.mock("../../services/GameStatsService", () => ({
  __esModule: true,
  default: { getGameStatsId: () => Promise.resolve({ gameResult: "ONGOING" }) },
}));
jest.mock("../../config/games", () => ({
  GAMES: {
    hangman: {
      homeRoute: "/hangman",
      gameService: {
        getGameById: (...args) => mockGetGameById(...args),
        getCurrentGameAlphabet: (...args) => mockGetCurrentGameAlphabet(...args),
        getUsedLetters: (...args) => mockGetUsedLetters(...args),
        updateGame: (...args) => mockUpdateGame(...args),
      },
    },
  },
}));

const game = (numberTries) => ({
  id: "42",
  numberTries,
  hiddenWord: "CAT",
  currentWord: "___",
});

beforeEach(() => {
  jest.clearAllMocks();
  mockGetGameById.mockResolvedValue(game(5));
  mockGetCurrentGameAlphabet.mockResolvedValue(["A", "B", "C"]);
  mockGetUsedLetters.mockResolvedValue([]);
  mockUpdateGame.mockResolvedValue({});
});

test("FE-06: initial snapshot shows game, alphabet and used letters together", async () => {
  render(<HangmanSingleplayerGamePage />);

  expect(await screen.findByText("Number tries remaining: 5")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "A" })).toBeInTheDocument();
  expect(screen.getByText("Used letters:")).toBeInTheDocument();
});

test("FE-06: a double-click while a guess is in flight sends only one guess", async () => {
  let resolveUpdate;
  mockUpdateGame.mockImplementation(() => new Promise((resolve) => {
    resolveUpdate = resolve;
  }));
  render(<HangmanSingleplayerGamePage />);
  await screen.findByText("Number tries remaining: 5");

  const buttonA = screen.getByRole("button", { name: "A" });
  fireEvent.click(buttonA);
  fireEvent.click(buttonA);

  expect(mockUpdateGame).toHaveBeenCalledTimes(1);
  expect(mockUpdateGame).toHaveBeenCalledWith("42", "A");
  expect(buttonA).toBeDisabled();

  await act(async () => {
    resolveUpdate({});
  });
  await waitFor(() => expect(buttonA).not.toBeDisabled());
});

test("FE-06: after a guess the display is refreshed from the canonical snapshot", async () => {
  mockGetGameById
    .mockResolvedValueOnce(game(5))
    .mockResolvedValueOnce(game(4));
  mockGetUsedLetters.mockResolvedValueOnce([]).mockResolvedValueOnce(["A"]);
  render(<HangmanSingleplayerGamePage />);
  await screen.findByText("Number tries remaining: 5");

  fireEvent.click(screen.getByRole("button", { name: "A" }));

  expect(await screen.findByText("Number tries remaining: 4")).toBeInTheDocument();
  expect(screen.getByText("Used letters: A")).toBeInTheDocument();
});
