# Web Platform for Games — Frontend

React client for the multiplayer games platform (Tic-Tac-Toe, Hangman,
Dots and Boxes, chat, statistics).

- **Backend repository:** https://github.com/Petretooo/web-platform-for-games-server-microservices
- **Backend handbook:** https://github.com/Petretooo/web-platform-for-games-server-microservices#readme

## Prerequisites

| Tool | Version | How to get it |
|---|---|---|
| Node.js | **24** | `.nvmrc` / `.node-version` pin 24; `engines` in `package.json` enforces `node 24.x`, `npm >=11`. Use `nvm use` / `fnm use` if you have one. |
| npm | **>= 11** | Bundled with Node 24. |

No global Maven or Java is needed for the frontend.

## Quick start

The backend must be running first (see the backend README):
`docker compose up -d` + `./local-stack.sh start` in the backend repo.

```bash
npm ci        # install exactly the lockfile versions (never `npm install`)
npm start     # http://localhost:3000
```

`npm start` runs the Vite dev server, which proxies `/api/*` and the
WebSocket endpoints (`/tictactoe-ws`, `/hangman-ws`,
`/dotsandboxes-ws`, `/chat-ws`) to the API gateway at
`http://localhost:8080` (see the `server.proxy` section of
`vite.config.js`; `ws: true` enables the SockJS/WebSocket upgrades).

## Commands

```bash
npm ci                  # install dependencies from package-lock.json
npm start               # dev server (http://localhost:3000)
npm run dev             # same as npm start
npm test                # tests (Vitest, single run)
npm run test:watch      # tests in watch mode
npm run lint            # ESLint on src/
npm run format          # Prettier write
npm run format:check    # Prettier check
npm run build           # production build into dist/
npm run preview         # serve the production build locally
```

## Configuration

| Variable | Default | Notes |
|---|---|---|
| `VITE_API_BASE_URL` | `""` (relative URLs) | Set only to point at a different API origin; normally the dev proxy / same-origin deployment handles it. |

## Troubleshooting

- **WebSocket games never connect** — the backend stack must be up and
  the gateway reachable on `:8080`; check the `server.proxy` paths in
  `vite.config.js` against the gateway route table.
- **Wrong Node version** — `npm ci` may warn about `engines`; switch to
  Node 24 (`nvm use`) and re-run `npm ci`.
- **Stale dependencies** — delete `node_modules` and re-run `npm ci`
  (do not use `npm install`; it can drift from the lockfile CI uses).
