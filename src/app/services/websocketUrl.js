// Builds the SockJS URL for a WebSocket endpoint so the connection works
// the same way in development (Vite dev server) and behind a reverse proxy.
//
// Two things matter here:
//
// 1. Same origin. Browsers cannot set headers on the SockJS handshake
//    requests, and hitting the backend directly (http://localhost:8080) from
//    the app (http://localhost:3000) would be a cross-origin request that the
//    backend does not CORS-allow. By using window.location.origin the request
//    stays same-origin and the Vite dev proxy forwards it to the gateway
//    (which in turn routes /xxx-ws to the right multiplayer service).
//
// 2. The JWT rides as a ?token= query parameter. The backend's
//    JwtHandshakeInterceptor reads the token from there (a Bearer header is
//    not an option for browser SockJS handshakes). SockJS keeps the query
//    string on every transport sub-request (info / xhr / websocket), so a
//    single ?token= on the base URL authenticates the whole connection.
import AuthenticationService from "./AuthenticationService";

export function buildWsUrl(path) {
  const user = AuthenticationService.getCurrentUser();
  const token = user && user.accessToken ? user.accessToken : "";
  return `${window.location.origin}${path}?token=${encodeURIComponent(token)}`;
}

export default buildWsUrl;
