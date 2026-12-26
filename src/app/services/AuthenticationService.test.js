import { vi } from "vitest";
import AuthenticationService from "./AuthenticationService";
import apiClient from "./apiClient";
import { API } from "../constants/api";
import { clearCurrentUser, getCurrentUser } from "./authSession";

vi.mock("./apiClient", () => ({
  __esModule: true,
  default: { post: vi.fn() },
}));

const USER = {
  userId: "user-1",
  username: "alice",
  accessToken: "jwt-token",
  tokenType: "Bearer",
  authorities: [{ authority: "ROLE_USER" }],
};

beforeEach(() => {
  vi.clearAllMocks();
  clearCurrentUser();
});

describe("AuthenticationService", () => {
  test("signin stores the user in memory and returns the payload", async () => {
    apiClient.post.mockResolvedValue({ data: USER });

    const data = await AuthenticationService.signin("alice", "password123");

    expect(apiClient.post).toHaveBeenCalledWith(API.AUTH_TOKENS, {
      username: "alice",
      password: "password123",
    });
    expect(data).toEqual(USER);
    expect(AuthenticationService.getCurrentUser()).toEqual(USER);
    expect(getCurrentUser()).toEqual(USER);
  });

  test("signin without an access token does not store a user", async () => {
    apiClient.post.mockResolvedValue({ data: { username: "alice" } });

    await AuthenticationService.signin("alice", "password123");

    expect(AuthenticationService.getCurrentUser()).toBeNull();
  });

  test("signOut clears the in-memory user", async () => {
    apiClient.post.mockResolvedValue({ data: USER });
    await AuthenticationService.signin("alice", "password123");

    AuthenticationService.signOut();

    expect(AuthenticationService.getCurrentUser()).toBeNull();
  });

  test("register posts the sign-up form without storing a user", async () => {
    apiClient.post.mockResolvedValue({
      data: { message: "User alice is registered successfully!" },
    });

    await AuthenticationService.register("alice", "alice@example.com", "password123");

    expect(apiClient.post).toHaveBeenCalledWith(API.AUTH_REGISTRATIONS, {
      username: "alice",
      email: "alice@example.com",
      password: "password123",
    });
    expect(AuthenticationService.getCurrentUser()).toBeNull();
  });

  test("checkAuthority redirects anonymous users and accepts signed-in ones", () => {
    const locationStub = { href: "" };
    Object.defineProperty(window, "location", {
      value: locationStub,
      configurable: true,
      writable: true,
    });

    expect(AuthenticationService.checkAuthority(null)).toBe(false);
    expect(locationStub.href).toBe("/signin");
    expect(AuthenticationService.checkAuthority(USER)).toBe(true);
  });
});
