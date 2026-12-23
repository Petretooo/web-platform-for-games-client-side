import { buildWsUrl } from "./websocketUrl";

test("buildWsUrl never puts a token in the URL (SEC-09)", () => {
  const url = buildWsUrl("/hangman-ws");
  expect(url).toBe(`${window.location.origin}/hangman-ws`);
  expect(url).not.toContain("token");
});
