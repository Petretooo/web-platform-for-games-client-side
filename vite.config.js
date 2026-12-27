import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Dev server on :3000 (the port the handbook and the backend's CORS setup
// expect). The proxy forwards /api/* and the four SockJS/STOMP endpoints to
// the gateway on :8080; `ws: true` enables WebSocket upgrades, which the
// generic proxy string in the old CRA setup could not do.
// INF-01: dev-server proxy target. The localhost default is local-dev only;
// set GATEWAY_TARGET (e.g. http://api-gateway:8080 inside compose) for any
// non-local run. The browser itself always talks to this dev server, so the
// backend's allowed-origins still need the Vite origin (see docs/CONFIGURATION.md).
const GATEWAY_TARGET = process.env.GATEWAY_TARGET || "http://localhost:8080";
const WEBSOCKET_PATHS = ["/dotsandboxes-ws", "/hangman-ws", "/tictactoe-ws", "/chat-ws"];

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      "/api": { target: GATEWAY_TARGET, changeOrigin: true },
      ...Object.fromEntries(
        WEBSOCKET_PATHS.map((path) => [path, { target: GATEWAY_TARGET, changeOrigin: true, ws: true }]),
      ),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/setupTests.js"],
    globals: true,
    // QA-06: e2e/*.spec.js are Playwright specs, not Vitest tests.
    exclude: ["**/node_modules/**", "**/dist/**", "e2e/**"],
  },
});
