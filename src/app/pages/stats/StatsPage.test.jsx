import { vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import StatsPage from "./StatsPage";
import StatsService from "../../services/StatsService";

vi.mock("../../services/StatsService", () => ({
  __esModule: true,
  default: { getAllStats: vi.fn() },
}));

vi.mock("../../components/AppNavbar", () => ({
  default: function MockAppNavbar() {
    return <div data-testid="navbar" />;
  },
}));

const STATS = [
  { gameTitle: "HANGMAN", gameMode: "SINGLEPLAYER", popularityCounter: 12 },
  { gameTitle: "HANGMAN", gameMode: "MULTIPLAYER", popularityCounter: 7 },
  { gameTitle: "TICTACTOE", gameMode: "MULTIPLAYER", popularityCounter: 5 },
  { gameTitle: "DOTSANDBOXES", gameMode: "MULTIPLAYER", popularityCounter: 3 },
];

function renderPage() {
  return render(
    <MemoryRouter>
      <StatsPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("StatsPage", () => {
  test("shows loading, then the chart once stats arrive", async () => {
    let resolveStats;
    StatsService.getAllStats.mockReturnValue(
      new Promise((resolve) => (resolveStats = resolve)),
    );
    renderPage();

    expect(screen.getByText("Loading game statistics…")).toBeInTheDocument();
    resolveStats(STATS);

    await waitFor(() => expect(screen.queryByText("Loading game statistics…")).toBeNull());
    expect(screen.getByText("Game popularity")).toBeInTheDocument();
    expect(screen.getByText("Hangman")).toBeInTheDocument();
    expect(screen.getByText("Tic-Tac-Toe")).toBeInTheDocument();
    expect(screen.getByText("Dots-and-Boxes")).toBeInTheDocument();
  });

  test("shows an error with retry when loading fails", async () => {
    StatsService.getAllStats.mockRejectedValue(new Error("Service unavailable"));
    renderPage();

    expect(await screen.findByText("Service unavailable")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument();
  });

  test("retry reloads the stats after a failure", async () => {
    StatsService.getAllStats
      .mockRejectedValueOnce({})
      .mockResolvedValueOnce(STATS);
    renderPage();

    await userEvent.click(await screen.findByRole("button", { name: /try again/i }));

    await waitFor(() => expect(screen.getByText("Hangman")).toBeInTheDocument());
    expect(StatsService.getAllStats).toHaveBeenCalledTimes(2);
  });
});
