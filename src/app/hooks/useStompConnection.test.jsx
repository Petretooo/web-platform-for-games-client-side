import { vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useStompConnection } from "./useStompConnection";
import AuthenticationService from "../services/AuthenticationService";

const clients = [];

vi.mock("@stomp/stompjs", () => ({
  Client: class MockClient {
    constructor(config) {
      this.config = config;
      this.connected = false;
      this.activate = vi.fn(() => {
        this.connected = true;
        this.config.onConnect?.();
      });
      this.deactivate = vi.fn(() => {
        this.connected = false;
      });
      this.publish = vi.fn();
      this.subscribe = vi.fn();
      clients.push(this);
    }
  },
}));

vi.mock("sockjs-client", () => ({
  __esModule: true,
  default: class MockSockJS {
    constructor(url) {
      this.url = url;
    }
  },
}));

vi.mock("../services/AuthenticationService", () => ({
  __esModule: true,
  default: { getCurrentUser: vi.fn() },
}));

beforeEach(() => {
  vi.clearAllMocks();
  clients.length = 0;
  AuthenticationService.getCurrentUser.mockReturnValue({
    userId: "user-1",
    username: "alice",
    accessToken: "jwt-token",
  });
});

describe("useStompConnection", () => {
  test("activates a client with the Bearer token in CONNECT headers, not the URL", () => {
    renderHook(() => useStompConnection("/hangman-ws"));

    expect(clients).toHaveLength(1);
    expect(clients[0].activate).toHaveBeenCalledTimes(1);
    expect(clients[0].config.connectHeaders).toEqual({ Authorization: "Bearer jwt-token" });
    expect(clients[0].config.webSocketFactory()).toBeDefined();
  });

  test("reports connected and invokes onConnected after activation", async () => {
    const onConnected = vi.fn();
    const { result } = renderHook(() => useStompConnection("/hangman-ws", { onConnected }));

    await waitFor(() => expect(result.current.connected).toBe(true));
    expect(onConnected).toHaveBeenCalledTimes(1);
  });

  test("send and subscribe publish through the connected client", () => {
    const { result } = renderHook(() => useStompConnection("/hangman-ws"));

    act(() => {
      result.current.send("/app/message/hangman/room-1", { senderId: "user-1", message: "a" });
      result.current.subscribe("/topic/hangman/room-1", vi.fn());
    });

    expect(clients[0].publish).toHaveBeenCalledWith({
      destination: "/app/message/hangman/room-1",
      body: JSON.stringify({ senderId: "user-1", message: "a" }),
    });
    expect(clients[0].subscribe).toHaveBeenCalledWith("/topic/hangman/room-1", expect.any(Function));
  });

  test("send and subscribe no-op before the client is connected", () => {
    const { result } = renderHook(() => useStompConnection("/hangman-ws"));
    clients[0].connected = false;

    act(() => {
      result.current.send("/app/message/hangman/room-1", { message: "a" });
      result.current.subscribe("/topic/hangman/room-1", vi.fn());
    });

    expect(clients[0].publish).not.toHaveBeenCalled();
    expect(clients[0].subscribe).not.toHaveBeenCalled();
  });

  test("deactivates the client on unmount and clears connected", async () => {
    const { result, unmount } = renderHook(() => useStompConnection("/hangman-ws"));
    await waitFor(() => expect(result.current.connected).toBe(true));

    unmount();

    expect(clients[0].deactivate).toHaveBeenCalledTimes(1);
  });

  test("does not create a client without a wsPath", () => {
    renderHook(() => useStompConnection(undefined));

    expect(clients).toHaveLength(0);
  });

  test("routes STOMP errors to onError instead of logging", () => {
    const onError = vi.fn();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    renderHook(() => useStompConnection("/hangman-ws", { onError }));

    clients[0].config.onStompError({ message: "boom" });

    expect(onError).toHaveBeenCalledWith({ message: "boom" });
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
