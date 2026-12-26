import { vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useStompConnection, HEARTBEAT_MS, MAX_RECONNECT_ATTEMPTS } from "./useStompConnection";
import AuthenticationService from "../services/AuthenticationService";

const clients = [];

vi.mock("@stomp/stompjs", () => ({
  Client: class MockClient {
    constructor(config) {
      this.config = config;
      this.connected = false;
      this.autoConnect = true;
      this.activate = vi.fn(() => {
        this.connected = true;
        if (this.autoConnect) {
          this.config.onConnect?.();
        }
      });
      this.deactivate = vi.fn(() => {
        this.connected = false;
      });
      this.publish = vi.fn();
      this.subscribe = vi.fn(() => ({ unsubscribe: vi.fn() }));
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

afterEach(() => {
  vi.useRealTimers();
});

describe("useStompConnection", () => {
  test("activates a client with the Bearer token in CONNECT headers, not the URL", () => {
    renderHook(() => useStompConnection("/hangman-ws"));

    expect(clients).toHaveLength(1);
    expect(clients[0].activate).toHaveBeenCalledTimes(1);
    expect(clients[0].config.connectHeaders).toEqual({ Authorization: "Bearer jwt-token" });
    expect(clients[0].config.webSocketFactory()).toBeDefined();
  });

  test("configures heartbeats and disables unbounded library reconnects", () => {
    renderHook(() => useStompConnection("/hangman-ws"));

    expect(clients[0].config.heartbeatIncoming).toBe(HEARTBEAT_MS);
    expect(clients[0].config.heartbeatOutgoing).toBe(HEARTBEAT_MS);
    expect(clients[0].config.reconnectDelay).toBe(0);
  });

  test("reports connected and invokes onConnected after activation", async () => {
    const onConnected = vi.fn();
    const { result } = renderHook(() => useStompConnection("/hangman-ws", { onConnected }));

    await waitFor(() => expect(result.current.connected).toBe(true));
    expect(result.current.status).toBe("connected");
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
    expect(clients[0].subscribe).toHaveBeenCalledWith(
      "/topic/hangman/room-1",
      expect.any(Function),
    );
  });

  test("send no-ops before the client is connected", () => {
    const { result } = renderHook(() => useStompConnection("/hangman-ws"));
    clients[0].connected = false;

    act(() => {
      result.current.send("/app/message/hangman/room-1", { message: "a" });
    });

    expect(clients[0].publish).not.toHaveBeenCalled();
  });

  test("a subscribe issued before connecting is established on connect", () => {
    const { result } = renderHook(() => useStompConnection("/hangman-ws"));
    clients[0].connected = false;

    act(() => {
      result.current.subscribe("/topic/hangman/room-1", vi.fn());
    });
    expect(clients[0].subscribe).not.toHaveBeenCalled();

    act(() => {
      clients[0].connected = true;
      clients[0].config.onConnect();
    });

    expect(clients[0].subscribe).toHaveBeenCalledTimes(1);
    expect(clients[0].subscribe).toHaveBeenCalledWith(
      "/topic/hangman/room-1",
      expect.any(Function),
    );
  });

  test("subscribing the same destination twice creates one subscription", () => {
    const { result } = renderHook(() => useStompConnection("/hangman-ws"));

    act(() => {
      result.current.subscribe("/topic/hangman/room-1", vi.fn());
      result.current.subscribe("/topic/hangman/room-1", vi.fn());
    });

    expect(clients[0].subscribe).toHaveBeenCalledTimes(1);
  });

  test("unsubscribe removes the registration and the active subscription", () => {
    const { result } = renderHook(() => useStompConnection("/hangman-ws"));
    act(() => {
      result.current.subscribe("/topic/hangman/room-1", vi.fn());
    });
    const active = clients[0].subscribe.mock.results[0].value;

    act(() => {
      result.current.unsubscribe("/topic/hangman/room-1");
    });

    expect(active.unsubscribe).toHaveBeenCalledTimes(1);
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

  test("routes STOMP errors to onError and enters the error state", () => {
    const onError = vi.fn();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result } = renderHook(() => useStompConnection("/hangman-ws", { onError }));

    act(() => {
      clients[0].config.onStompError({ message: "boom" });
    });

    expect(onError).toHaveBeenCalledWith({ message: "boom" });
    expect(result.current.status).toBe("error");
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  test("reconnects with backoff and re-establishes subscriptions exactly once", () => {
    vi.useFakeTimers();
    const onConnected = vi.fn();
    const { result } = renderHook(() => useStompConnection("/hangman-ws", { onConnected }));
    act(() => {
      result.current.subscribe("/topic/hangman/room-1", vi.fn());
    });
    expect(clients[0].subscribe).toHaveBeenCalledTimes(1);

    act(() => {
      clients[0].config.onDisconnect();
    });
    expect(result.current.status).toBe("connecting");
    expect(clients[0].activate).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(1_000);
    });

    expect(clients[0].activate).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe("connected");
    // One initial subscription plus one re-establishment for the new
    // connection; the onConnected re-run must not add a duplicate.
    expect(clients[0].subscribe).toHaveBeenCalledTimes(2);
    expect(onConnected).toHaveBeenCalledTimes(2);
  });

  test("stops reconnecting after the bounded number of attempts", () => {
    vi.useFakeTimers();
    const onError = vi.fn();
    const { result } = renderHook(() =>
      useStompConnection("/hangman-ws", { onError, maxReconnectAttempts: 2 }),
    );
    // Retries never connect, so the attempt counter is not reset.
    clients[0].autoConnect = false;

    for (let attempt = 0; attempt < 3; attempt += 1) {
      act(() => {
        clients[0].config.onDisconnect();
      });
      act(() => {
        vi.advanceTimersByTime(30_000);
      });
    }

    expect(result.current.status).toBe("error");
    expect(onError).toHaveBeenCalledTimes(1);
    // Initial activation plus the two bounded retries, then it gives up.
    expect(clients[0].activate).toHaveBeenCalledTimes(3);
  });

  test("unmount cancels a pending reconnect", () => {
    vi.useFakeTimers();
    const { unmount } = renderHook(() => useStompConnection("/hangman-ws"));

    act(() => {
      clients[0].config.onDisconnect();
    });
    unmount();

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(clients[0].activate).toHaveBeenCalledTimes(1);
    expect(clients[0].deactivate).toHaveBeenCalledTimes(1);
  });

  test("exports a bounded default reconnect budget", () => {
    expect(MAX_RECONNECT_ATTEMPTS).toBeGreaterThan(0);
    expect(MAX_RECONNECT_ATTEMPTS).toBeLessThanOrEqual(10);
  });
});
