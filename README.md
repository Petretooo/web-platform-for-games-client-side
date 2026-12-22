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

`npm start` proxies `/api/*` and the WebSocket endpoints
(`/tictactoe-ws`, `/hangman-ws`, `/dotsandboxes-ws`, `/chat-ws`) to the
API gateway at `http://localhost:8080` (see `src/setupProxy.js` and the
`proxy` field in `package.json`).

## Commands

```bash
npm ci                  # install dependencies from package-lock.json
npm start               # dev server (http://localhost:3000)
npm test                # tests (CI=true npm test -- --watchAll=false for CI)
npm run lint            # ESLint on src/
npm run format          # Prettier write
npm run format:check    # Prettier check
npm run build           # production build into build/
```

All scripts set `NODE_OPTIONS=--openssl-legacy-provider` via `cross-env`,
which Create React App 4 needs on modern Node/OpenSSL.

## Configuration

| Variable | Default | Notes |
|---|---|---|
| `REACT_APP_API_BASE_URL` | `""` (relative URLs) | Set only to point at a different API origin; normally the dev proxy / same-origin deployment handles it. |

## Troubleshooting

- **`npm start` fails with OpenSSL / `error:0308010C`** — the scripts
  already pass `--openssl-legacy-provider`; if you run `react-scripts`
  directly, add `NODE_OPTIONS=--openssl-legacy-provider` yourself.
- **WebSocket games never connect** — the backend stack must be up and
  the gateway reachable on `:8080`; check `src/setupProxy.js` paths
  against the gateway route table.
- **Wrong Node version** — `npm ci` may warn about `engines`; switch to
  Node 24 (`nvm use`) and re-run `npm ci`.
- **Stale dependencies** — delete `node_modules` and re-run `npm ci`
  (do not use `npm install`; it can drift from the lockfile CI uses).
