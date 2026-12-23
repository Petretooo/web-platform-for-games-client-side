import { useCallback, useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import AuthenticationService from "../services/AuthenticationService";
import buildWsUrl from "../services/websocketUrl";

// One STOMP connection for every lobby, game page and the chat room,
// replacing the seven hand-rolled SockJS + over(Sock) setups.
//
//   const { send, subscribe, connected } = useStompConnection(game.wsPath, {
//     onConnected: () => { subscribe(`/...`, onMessageReceived); sendJoin(); },
//   });
//
// The client lives in a ref (never module scope), is created on mount and
// disconnected on unmount. `send` / `subscribe` no-op until a client exists,
// matching the guards the old code had around `stompClientRef.current`.
// `onConnected` / `onError` are read through refs, so a callback captured
// by the connect handshake always sees the latest render's props/state
// instead of a stale closure.
export function useStompConnection(wsPath, { onConnected, onError } = {}) {
  const clientRef = useRef(null);
  const [connected, setConnected] = useState(false);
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
    // The token rides in the STOMP CONNECT frame, not the URL (SEC-09):
    // the backend validates it there and binds the principal to the
    // session. Read fresh at connect time from the in-memory session.
    const user = AuthenticationService.getCurrentUser();
    const client = new Client({
      webSocketFactory: () => new SockJS(buildWsUrl(wsPath)),
      connectHeaders: user?.accessToken
        ? { Authorization: `Bearer ${user.accessToken}` }
        : {},
      reconnectDelay: 0,
      onConnect: () => {
        setConnected(true);
        if (onConnectedRef.current) {
          onConnectedRef.current();
        }
      },
      onStompError: (frame) => {
        if (onErrorRef.current) {
          onErrorRef.current(frame);
        } else {
          console.error("STOMP connection error:", frame);
        }
      },
      onWebSocketError: (event) => {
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
      client.deactivate();
      if (clientRef.current === client) {
        clientRef.current = null;
      }
      setConnected(false);
    };
  }, [wsPath]);

  const send = useCallback((destination, body) => {
    if (clientRef.current?.connected) {
      clientRef.current.publish({ destination, body: JSON.stringify(body) });
    }
  }, []);

  const subscribe = useCallback((destination, handler) => {
    if (clientRef.current?.connected) {
      clientRef.current.subscribe(destination, handler);
    }
  }, []);

  return { send, subscribe, connected };
}

export default useStompConnection;
