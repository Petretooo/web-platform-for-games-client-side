// Builds the SockJS URL for a WebSocket endpoint so the connection works
// the same way in development (Vite dev server) and behind a reverse proxy.
//
// Same origin. Browsers cannot set headers on the SockJS handshake
// requests, and hitting the backend directly (http://localhost:8080) from
// the app (http://localhost:3000) would be a cross-origin request that the
// backend does not CORS-allow. By using window.location.origin the request
// stays same-origin and the Vite dev proxy forwards it to the gateway
// (which in turn routes /xxx-ws to the right multiplayer service).
//
// The JWT is NOT in the URL (SEC-09): it travels in the STOMP CONNECT
// frame's Authorization header instead (see useStompConnection), so it
// never appears in URLs, proxy logs or browser history.
export function buildWsUrl(path) {
  return `${window.location.origin}${path}`;
}

export default buildWsUrl;
