import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ResultPopup from "./ResultPopup";

const renderPopup = (props) =>
  render(
    <MemoryRouter>
      <ResultPopup {...props} />
    </MemoryRouter>
  );

test("shows the won title and links back to the given home path", () => {
  renderPopup({ result: "won", show: true, homePath: "/tictactoe" });
  expect(screen.getByText("You won!")).toBeInTheDocument();
  expect(screen.getByText("Back to menu")).toHaveAttribute(
    "href",
    "/tictactoe"
  );
});

test("shows the revealed word only when one is provided", () => {
  renderPopup({
    result: "lost",
    show: true,
    homePath: "/hangman",
    word: "secret",
  });
  expect(screen.getByText("You lose!")).toBeInTheDocument();
  expect(screen.getByText("Word: secret")).toBeInTheDocument();
});

test("draw has its own title and no word line", () => {
  renderPopup({ result: "draw", show: true, homePath: "/dotsandboxes" });
  expect(screen.getByText("The game is draw!")).toBeInTheDocument();
  expect(screen.queryByText(/Word:/)).not.toBeInTheDocument();
});
