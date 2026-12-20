import { render, screen } from "@testing-library/react";
import App from "./App";
import AuthenticationService from "./app/services/AuthenticationService";

beforeEach(() => {
  localStorage.clear();
});

test("renders the home page game cards", async () => {
  render(<App />);
  // Home is React.lazy, so wait for its chunk to resolve.
  expect(await screen.findByAltText("Hangman game")).toBeInTheDocument();
  expect(screen.getByAltText("Dots and Boxes game")).toBeInTheDocument();
  expect(screen.getByAltText("Tic-Tac-Toe game")).toBeInTheDocument();
});

test("getCurrentUser returns null for a corrupt stored user", () => {
  localStorage.setItem("user", "{not json");
  expect(AuthenticationService.getCurrentUser()).toBeNull();
});

test("checkAuthority reports whether a user is present", () => {
  expect(AuthenticationService.checkAuthority({ userId: "1" })).toBe(true);
  expect(AuthenticationService.checkAuthority(null)).toBe(false);
});
