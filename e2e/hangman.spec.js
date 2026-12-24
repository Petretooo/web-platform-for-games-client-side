import { test, expect } from "@playwright/test";
import {
  createRoom,
  expectGameResult,
  joinRoom,
  readyUpAndEnterGame,
  registerAndSignIn,
  uniqueRoomName,
} from "./helpers.js";

async function openHangmanRoom(browser) {
  const contextA = await browser.newContext();
  const contextB = await browser.newContext();
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();
  await registerAndSignIn(pageA);
  await registerAndSignIn(pageB);
  const roomName = uniqueRoomName("hangman");
  await createRoom(pageA, "hangman", roomName);
  await joinRoom(pageB, "hangman", roomName);
  await readyUpAndEnterGame(pageA, pageB, "hangman");
  return { contextA, contextB, pageA, pageB };
}

test("two players complete a hangman game by guessing the alphabet", async ({ browser }) => {
  const { contextA, contextB, pageA, pageB } = await openHangmanRoom(browser);
  try {
    // Guessing every letter guarantees the game ends (word revealed or
    // tries exhausted), whichever player is on turn.
    for (const letter of "abcdefghijklmnopqrstuvwxyz") {
      if (await resultVisible(pageA) || (await resultVisible(pageB))) {
        break;
      }
      await clickEnabledLetter(pageA, pageB, letter);
    }
    await expectGameResult(pageA);
    await expectGameResult(pageB);
  } finally {
    await contextA.close();
    await contextB.close();
  }
});

test("players exchange chat messages inside the game", async ({ browser }) => {
  const { contextA, contextB, pageA, pageB } = await openHangmanRoom(browser);
  try {
    await pageA.locator(".chatButtonShow").click();
    await pageA.locator(".input-message").fill("good luck!");
    await pageA.locator(".send-button").click();
    await expect(pageA.locator(".message-data-me", { hasText: "good luck!" })).toBeVisible();

    await pageB.locator(".chatButtonShow").click();
    await expect(pageB.locator(".message-data-other", { hasText: "good luck!" })).toBeVisible({
      timeout: 15 * 1000,
    });
  } finally {
    await contextA.close();
    await contextB.close();
  }
});

test("reloading the game page restores the state from the server", async ({ browser }) => {
  const { contextA, contextB, pageA, pageB } = await openHangmanRoom(browser);
  try {
    await clickEnabledLetter(pageA, pageB, "a");
    await expect(pageA.locator(".usedLetters")).toContainText("a");
    await expect(pageB.locator(".usedLetters")).toContainText("a");

    await pageA.reload();
    await expect(pageA.locator(".usedLetters")).toContainText("a", { timeout: 15 * 1000 });
    await expect(pageA.locator(".hiddenWord")).toBeVisible();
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

async function clickEnabledLetter(pageA, pageB, letter) {
  const deadline = Date.now() + 30 * 1000;
  while (Date.now() < deadline) {
    for (const page of [pageA, pageB]) {
      const button = page.locator(".alphabet-buttons", { hasText: new RegExp(`^${letter}$`) });
      if (await button.isEnabled().catch(() => false)) {
        await button.click();
        return;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`No enabled alphabet button for '${letter}' within 30s`);
}
