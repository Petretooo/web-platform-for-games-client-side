import { test, expect } from "@playwright/test";
import {
  createRoom,
  expectGameResult,
  joinRoom,
  readyUpAndEnterGame,
  registerAndSignIn,
  uniqueRoomName,
} from "./helpers.js";

// Two independent browser contexts play a complete tic-tac-toe game:
// the first player takes the top row (0, 1, 2) and wins.
test("two players create, join, ready up and complete a game", async ({ browser }) => {
  const contextA = await browser.newContext();
  const contextB = await browser.newContext();
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();
  try {
    await registerAndSignIn(pageA);
    await registerAndSignIn(pageB);

    const roomName = uniqueRoomName("ttt");
    await createRoom(pageA, "tictactoe", roomName);
    await joinRoom(pageB, "tictactoe", roomName);

    await readyUpAndEnterGame(pageA, pageB, "tictactoe");

    // First player wins the top row: 0, 3, 1, 4, 2.
    for (const position of [0, 3, 1, 4, 2]) {
      await clickEnabledSquare(pageA, pageB, position);
    }

    await expectGameResult(pageA);
    await expectGameResult(pageB);
    await expect(pageA.getByRole("heading", { name: "You won!" })).toBeVisible();
    await expect(pageB.getByRole("heading", { name: "You lose!" })).toBeVisible();
  } finally {
    await contextA.close();
    await contextB.close();
  }
});

async function clickEnabledSquare(pageA, pageB, position) {
  // Whichever player's turn it is has the board enabled; wait for one
  // of the two pages to offer an enabled square at this position.
  const deadline = Date.now() + 30 * 1000;
  while (Date.now() < deadline) {
    for (const page of [pageA, pageB]) {
      const square = page.locator(".squares").nth(position);
      if (await square.isEnabled().catch(() => false)) {
        await square.click();
        return;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`No enabled square at position ${position} within 30s`);
}
