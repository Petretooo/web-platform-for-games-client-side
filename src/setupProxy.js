// Proxies the platform's SockJS/STOMP endpoints to the API gateway WITH WebSocket
// upgrade support. The generic "proxy" string in package.json cannot enable
// WebSocket upgrades, and the backend (Spring Framework 6.2) requires POST for the
// SockJS xhr/xhr_streaming fallback transports, which the sockjs-client 1.x
// browser client never uses - so the raw WebSocket transport has to be reachable
// or no STOMP connection can ever be established. Requests outside these paths
// keep falling through to the package.json proxy.
const proxy = require("http-proxy-middleware");

const GATEWAY_TARGET = "http://localhost:8080";

// One SockJS/STOMP endpoint per multiplayer service (see the gateway route
// table). This file runs in Node (require), so it cannot import the ES
// constants in src/app/constants/websocket.js - keep the two in sync.
const WEBSOCKET_PATHS = ["/dotsandboxes-ws", "/hangman-ws", "/tictactoe-ws", "/chat-ws"];

module.exports = function setupProxy(app) {
  WEBSOCKET_PATHS.forEach((path) => {
    app.use(
      proxy(path, {
        target: GATEWAY_TARGET,
        changeOrigin: true,
        ws: true,
        logLevel: "warn",
      }),
    );
  });
};
