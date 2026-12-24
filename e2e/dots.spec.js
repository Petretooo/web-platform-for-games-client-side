import { test, expect } from "@playwright/test";
import {
  createRoom,
  expectGameResult,
  joinRoom,
  readyUpAndEnterGame,
  registerAndSignIn,
  uniqueRoomName,
} from "./helpers.js";

// The default board has 84 physical edges; claiming every one ends the
// game. The helper alternates between the two contexts, always clicking
// an edge on whichever page currently has the board enabled.
test("two players complete a dots and boxes game", async ({ browser }) => {
  test.setTimeout(10 * 60 * 1000);

  const contextA = await browser.newContext();
  const contextB = await browser.newContext();
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();
  try {
    await registerAndSignIn(pageA);
    await registerAndSignIn(pageB);

    const roomName = uniqueRoomName("dots");
    await createRoom(pageA, "dotsandboxes", roomName);
    await joinRoom(pageB, "dotsandboxes", roomName);

    await readyUpAndEnterGame(pageA, pageB, "dotsandboxes");

    for (let move = 0; move < 84; move++) {
      if (await resultVisible(pageA) || (await resultVisible(pageB))) {
        break;
      }
      await clickEnabledEdge(pageA, pageB);
    }

    await expectGameResult(pageA);
    await expectGameResult(pageB);
  } finally {
    await contextA.close();
    await contextB.close();
  }
});

async function resultVisible(page) {
  return page
    .getByRole("heading", { name: /You won!|You lose!|The game is draw!/ })
    .isVisible()
    .catch(() => false);
}

async function clickEnabledEdge(pageA, pageB) {
  const deadline = Date.now() + 30 * 1000;
  while (Date.now() < deadline) {
    for (const page of [pageA, pageB]) {
      const edge = page.locator('button[data-active="true"]:not([disabled])').first();
      if ((await edge.count()) > 0 && (await edge.isEnabled().catch(() => false))) {
        const fromDot = await edge.getAttribute("data-from-dot");
        const toDot = await edge.getAttribute("data-to-dot");
        await edge.click();
        // Wait until the move lands: the edge becomes unavailable.
        await expect(
          page.locator(`button[data-from-dot="${fromDot}"][data-to-dot="${toDot}"]`),
        ).toBeDisabled({ timeout: 15 * 1000 });
        return;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("No enabled edge within 30s");
}
