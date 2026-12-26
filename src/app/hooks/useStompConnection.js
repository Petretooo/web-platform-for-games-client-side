import { useCallback, useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import AuthenticationService from "../services/AuthenticationService";
import buildWsUrl from "../services/websocketUrl";

// One STOMP connection for every lobby, game page and the chat room,
// replacing the seven hand-rolled SockJS + over(Sock) setups.
//
//   const { send, subscribe, connected, status } = useStompConnection(game.wsPath, {
//     onConnected: () => { subscribe(`/...`, onMessageReceived); sendJoin(); },
//   });
//
// The client lives in a ref (never module scope), is created on mount and
// disconnected on unmount. `send` no-ops until the client is connected.
// Subscriptions are registered in a ref and (re)established exactly once per
// connection, so a reconnect never creates duplicate subscriptions and a
// subscribe issued before connecting is not lost. Reconnects are bounded:
// exponential backoff up to MAX_RECONNECT_ATTEMPTS, then the hook enters the
// "error" state instead of retrying forever. `onConnected` / `onError` are
// read through refs, so a callback captured by the connect handshake always
// sees the latest render's props/state instead of a stale closure.

export const HEARTBEAT_MS = 10_000;
export const MAX_RECONNECT_ATTEMPTS = 5;
export const RECONNECT_BASE_DELAY_MS = 1_000;
export const RECONNECT_MAX_DELAY_MS = 30_000;

export function useStompConnection(
  wsPath,
  { onConnected, onError, maxReconnectAttempts = MAX_RECONNECT_ATTEMPTS } = {},
) {
  const clientRef = useRef(null);
  const subscriptionsRef = useRef(new Map());
  const activeSubscriptionsRef = useRef(new Map());
  const reconnectTimerRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const unmountedRef = useRef(false);
  const [status, setStatus] = useState("disconnected");
  const onConnectedRef = useRef(onConnected);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onConnectedRef.current = onConnected;
    onErrorRef.current = onError;
  });

  useEffect(() => {
    if (!wsPath) {
      return undefined;
    }
    unmountedRef.current = false;
    reconnectAttemptsRef.current = 0;
    // Capture the subscription registries so the cleanup clears the exact
    // maps this effect registered against (CI-04: exhaustive-deps).
    const subscriptions = subscriptionsRef.current;
    const activeSubscriptions = activeSubscriptionsRef.current;
    setStatus("connecting");
    // The token rides in the STOMP CONNECT frame, not the URL (SEC-09):
    // the backend validates it there and binds the principal to the
    // session. Read fresh at connect time from the in-memory session.
    const user = AuthenticationService.getCurrentUser();
    const client = new Client({
      webSocketFactory: () => new SockJS(buildWsUrl(wsPath)),
      connectHeaders: user?.accessToken ? { Authorization: `Bearer ${user.accessToken}` } : {},
      // Reconnects are handled manually (bounded backoff below), not by
      // the library's unbounded reconnectDelay.
      reconnectDelay: 0,
      heartbeatIncoming: HEARTBEAT_MS,
      heartbeatOutgoing: HEARTBEAT_MS,
      onConnect: () => {
        if (unmountedRef.current || clientRef.current !== client) {
          return;
        }
        reconnectAttemptsRef.current = 0;
        setStatus("connected");
        // (Re)establish every registered subscription exactly once for
        // this connection; the library does not resubscribe on its own.
        activeSubscriptions.clear();
        for (const [destination, handler] of subscriptions) {
          activeSubscriptions.set(destination, client.subscribe(destination, handler));
        }
        if (onConnectedRef.current) {
          onConnectedRef.current();
        }
      },
      onDisconnect: () => {
        if (unmountedRef.current || clientRef.current !== client) {
          return;
        }
        activeSubscriptions.clear();
        setStatus("connecting");
        reconnectAttemptsRef.current += 1;
        if (reconnectAttemptsRef.current > maxReconnectAttempts) {
          setStatus("error");
          const error = new Error(`STOMP reconnect attempts exhausted (${maxReconnectAttempts})`);
          if (onErrorRef.current) {
            onErrorRef.current(error);
          } else {
            console.error("STOMP connection error:", error);
          }
          return;
        }
        const delay = Math.min(
          RECONNECT_BASE_DELAY_MS * 2 ** (reconnectAttemptsRef.current - 1),
          RECONNECT_MAX_DELAY_MS,
        );
        reconnectTimerRef.current = setTimeout(() => {
          if (!unmountedRef.current && clientRef.current === client) {
            client.activate();
          }
        }, delay);
      },
      onStompError: (frame) => {
        if (unmountedRef.current) {
          return;
        }
        setStatus("error");
        if (onErrorRef.current) {
          onErrorRef.current(frame);
        } else {
          console.error("STOMP connection error:", frame);
        }
      },
      onWebSocketError: (event) => {
        if (unmountedRef.current) {
          return;
        }
        setStatus("error");
        if (onErrorRef.current) {
          onErrorRef.current(event);
        } else {
          console.error("STOMP connection error:", event);
        }
      },
    });
    clientRef.current = client;
    client.activate();
    return () => {
      unmountedRef.current = true;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      client.deactivate();
      if (clientRef.current === client) {
        clientRef.current = null;
      }
      subscriptions.clear();
      activeSubscriptions.clear();
      setStatus("disconnected");
    };
  }, [wsPath, maxReconnectAttempts]);

  const send = useCallback((destination, body) => {
    if (clientRef.current?.connected) {
      clientRef.current.publish({ destination, body: JSON.stringify(body) });
    }
  }, []);

  const subscribe = useCallback((destination, handler) => {
    subscriptionsRef.current.set(destination, handler);
    if (clientRef.current?.connected && !activeSubscriptionsRef.current.has(destination)) {
      activeSubscriptionsRef.current.set(
        destination,
        clientRef.current.subscribe(destination, handler),
      );
    }
  }, []);

  const unsubscribe = useCallback((destination) => {
    subscriptionsRef.current.delete(destination);
    const active = activeSubscriptionsRef.current.get(destination);
    if (active) {
      active.unsubscribe();
      activeSubscriptionsRef.current.delete(destination);
    }
  }, []);

  return {
    send,
    subscribe,
    unsubscribe,
    connected: status === "connected",
    status,
  };
}

export default useStompConnection;
