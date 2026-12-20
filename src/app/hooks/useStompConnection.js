import { useCallback, useEffect, useRef, useState } from "react";
import { over } from "stompjs";
import SockJS from "sockjs-client";
import getWsUrl from "../services/WebSocketUrl";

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
    const client = over(new SockJS(getWsUrl(wsPath)));
    clientRef.current = client;
    client.connect(
      {},
      () => {
        setConnected(true);
        if (onConnectedRef.current) {
          onConnectedRef.current();
        }
      },
      (err) => {
        if (onErrorRef.current) {
          onErrorRef.current(err);
        } else {
          console.error("STOMP connection error:", err);
        }
      }
    );
    return () => {
      try {
        client.disconnect();
      } catch (e) {
        // Socket already closed; nothing to clean up.
      }
      if (clientRef.current === client) {
        clientRef.current = null;
      }
      setConnected(false);
    };
  }, [wsPath]);

  const send = useCallback((destination, body) => {
    if (clientRef.current) {
      clientRef.current.send(destination, {}, JSON.stringify(body));
    }
  }, []);

  const subscribe = useCallback((destination, handler) => {
    if (clientRef.current) {
      clientRef.current.subscribe(destination, handler);
    }
  }, []);

  return { send, subscribe, connected };
}

export default useStompConnection;
