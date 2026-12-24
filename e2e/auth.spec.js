import { test, expect } from "@playwright/test";
import { registerAndSignIn, signIn, signOut, uniqueUser } from "./helpers.js";

test.describe("authentication", () => {
  test("sign up, sign in, and sign out", async ({ page }) => {
    const user = uniqueUser("auth");
    await registerAndSignIn(page, user);
    await expect(page.getByRole("link", { name: "Sign Out" })).toBeVisible();

    await signOut(page);
    await expect(page).toHaveURL(/\/home$/);
  });

  test("sign-in with a wrong password shows an error", async ({ page }) => {
    const user = uniqueUser("badpass");
    await registerAndSignIn(page, user);
    await signOut(page);

    await page.goto("/signin");
    await page.getByPlaceholder("Enter username").fill(user.username);
    await page.getByPlaceholder("Enter Password").fill("wrong-password");
    await page.getByRole("button", { name: "Sign In" }).click();
    await expect(page.getByText("Invalid username or password.")).toBeVisible();
    await expect(page).toHaveURL(/\/signin/);
  });

  test("protected pages redirect to sign-in when signed out", async ({ page }) => {
    await page.goto("/hangman");
    await expect(page).toHaveURL(/\/signin/);
  });

  test("a signed-in user can sign in again after sign-out", async ({ page }) => {
    const user = uniqueUser("again");
    await registerAndSignIn(page, user);
    await signOut(page);
    await signIn(page, user);
    await expect(page.getByRole("link", { name: "Sign Out" })).toBeVisible();
  });
});
