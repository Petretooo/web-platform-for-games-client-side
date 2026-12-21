import { deriveGameOutcome, isTerminalOutcome } from "./gameOutcome";

const ME = "user-1";
const OPPONENT = "user-2";

test("isDraw yields exactly one draw outcome", () => {
  expect(deriveGameOutcome({ isDraw: true }, ME)).toBe("draw");
});

test("winnerId matching the current user yields won", () => {
  expect(deriveGameOutcome({ winnerId: ME, loserId: OPPONENT }, ME)).toBe("won");
});

test("loserId matching the current user yields lost", () => {
  expect(deriveGameOutcome({ winnerId: OPPONENT, loserId: ME }, ME)).toBe("lost");
});

test("opponent winning without a loserId still resolves via winnerId only for the winner", () => {
  expect(deriveGameOutcome({ winnerId: OPPONENT }, ME)).toBe("none");
});

test("non-terminal payloads yield none", () => {
  expect(deriveGameOutcome({ senderId: ME, tryAgain: true }, ME)).toBe("none");
  expect(deriveGameOutcome({}, ME)).toBe("none");
  expect(deriveGameOutcome(null, ME)).toBe("none");
  expect(deriveGameOutcome({ isDraw: true }, undefined)).toBe("none");
});

test("legacy `draw` field is ignored: only canonical isDraw counts", () => {
  expect(deriveGameOutcome({ draw: true }, ME)).toBe("none");
});

test("isTerminalOutcome only accepts draw/won/lost", () => {
  expect(isTerminalOutcome("draw")).toBe(true);
  expect(isTerminalOutcome("won")).toBe(true);
  expect(isTerminalOutcome("lost")).toBe(true);
  expect(isTerminalOutcome("none")).toBe(false);
});
