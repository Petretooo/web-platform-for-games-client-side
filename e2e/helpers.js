import { expect } from "@playwright/test";

// Shared helpers for the end-to-end specs (QA-06). Every test gets
// fresh, uniquely-named users and rooms so specs never collide on the
// shared stack, and every multiplayer flow uses two independent
// browser contexts (one per player).

let counter = 0;

/**
 * A fresh account that satisfies the sign-up rules (username >= 5
 * characters, password >= 10) and cannot collide with another test.
 */
export function uniqueUser(prefix = "pw") {
  counter += 1;
  const suffix = `${Date.now().toString(36)}-${counter}`;
  return {
    username: `${prefix}-${suffix}`,
    email: `${prefix}-${suffix}@example.com`,
    password: "password123",
  };
}

export function uniqueRoomName(prefix = "room") {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter}`;
}

export async function signUp(page, user) {
  await page.goto("/signup");
  await page.getByPlaceholder("Enter username").fill(user.username);
  await page.getByPlaceholder("Enter Email").fill(user.email);
  await page.getByPlaceholder("Enter Password").fill(user.password);
  await page.getByRole("button", { name: "Create" }).click();
  await expect(page.getByText("Successful created account!")).toBeVisible();
}

export async function signIn(page, user) {
  await page.goto("/signin");
  await page.getByPlaceholder("Enter username").fill(user.username);
  await page.getByPlaceholder("Enter Password").fill(user.password);
  await page.getByRole("button", { name: "Sign In" }).click();
  await expect(page).toHaveURL(/\/$/);
}

/** Signs up and signs in a fresh user in one context. */
export async function registerAndSignIn(page, user = uniqueUser()) {
  await signUp(page, user);
  await signIn(page, user);
  return user;
}

/**
 * Creates a room on the game's multiplayer page and waits for its card
 * to appear in the room list. Returns the room name.
 */
export async function createRoom(page, gameKey, roomName = uniqueRoomName(gameKey)) {
  await page.goto(`/${gameKey}/multiplayer`);
  await page.locator("#addGame").click();
  await expect(page.getByRole("heading", { name: "Create room" })).toBeVisible();
  await page.locator('input[name="gameRoomName"]').fill(roomName);
  await page.getByRole("button", { name: "Create room" }).click();
  await expect(page.locator(".room-card", { hasText: roomName })).toBeVisible();
  return roomName;
}

/**
 * Joins an existing room from the room list and waits for the lobby.
 * The lobby joins the room over REST and opens the WebSocket.
 */
export async function joinRoom(page, gameKey, roomName) {
  await page.goto(`/${gameKey}/multiplayer`);
  await page.locator(".room-card", { hasText: roomName }).click();
  await expect(page.getByText(`Room's name: ${roomName}`)).toBeVisible();
  await page.getByRole("button", { name: "Join" }).click();
  await expect(page.getByRole("heading", { name: `Room name: ${roomName}` })).toBeVisible();
}

/** Marks the player ready in the lobby. */
export async function markReady(page) {
  await page.getByRole("button", { name: "Ready" }).click();
}

/** Waits for the lobby countdown to navigate into the game page. */
export async function waitForGamePage(page, gameKey) {
  await expect(page).toHaveURL(new RegExp(`/${gameKey}/multiplayer/room/.+`), {
    timeout: 30 * 1000,
  });
}

/**
 * Both players mark ready, then both wait for the countdown to
 * navigate into the game page (the countdown only starts once both
 * are ready).
 */
export async function readyUpAndEnterGame(pageA, pageB, gameKey) {
  await markReady(pageA);
  await markReady(pageB);
  await waitForGamePage(pageA, gameKey);
  await waitForGamePage(pageB, gameKey);
}

/** Waits for a result popup ("You won!" / "You lose!" / draw) on a page. */
export async function expectGameResult(page) {
  await expect(
    page.getByRole("heading", { name: /You won!|You lose!|The game is draw!/ }),
  ).toBeVisible({ timeout: 60 * 1000 });
}

/** Signs out from the navbar and waits for the sign-in link to return. */
export async function signOut(page) {
  await page.getByRole("link", { name: "Sign Out" }).click();
  await expect(page.getByRole("link", { name: "Sign In" })).toBeVisible();
}
