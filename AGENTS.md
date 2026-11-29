# AGENTS.md

## Layout

- `app/` — Cloudflare Pages site: React 18 + Vite + Tailwind frontend, Pages Functions API, D1 via Drizzle. This is the only npm package; run all npm commands here (no root `package.json`).
- `extension/` — Manifest V3 Chrome/Firefox extension, plain JS with no build step. Load `extension/` unpacked in Chrome, or `extension/manifest.json` in Firefox.
- `examples/` — gitignored local HTML fixtures, not part of the product.

## Commands

From `app/`:

- `npm install`
- `npm run build` — build the Pages site into `dist/`.
- `npm run dev` — Vite only. `/api/*` Pages Functions are not served and `/c/:id` skips the SEO/HTML rewrite.
- `npm run build && npm run dev:server` — full local stack on http://localhost:4000 (Pages Functions + local D1). For watch mode, run `npm run dev:build` and `npm run dev:server` in separate terminals.
- `npm run db:migrate:local` — required before the API works; otherwise you get "no such table: chats". After editing `database/schema.js`, run `npm run db:generate` first.
- `npm run lint`
- `npx vitest run` — there is no `test` script. Single file: `npx vitest run src/components/__tests__/ChatMessage.test.jsx`; filter by name with `-t "..."`.

From `extension/`:

- `node --test` — runs all `*.test.js` / `*.test.mjs`. Single file: `node --test export-utils.test.js`.
- `./package-extension.sh` (from repo root) — writes `ai-chat-export-extension.zip` (gitignored). Bump `manifest.json` `version` before packaging.

## Extension architecture

- The only declared content script is `content/loader.js`; it dynamically imports `content/main.js`, which selects a parser by URL (`isAvailable`) and maps results to `{source, message, thinking?}`.
- Parsers live in `content/parsers/`, extend `ChatParser`, and return `{title, messages: [{role, content, thinking?}]}`.
- All share/export formatting happens in `popup.js` via classic scripts `export-utils.js` and `excerpt-utils.js` (top-level globals for the popup, `module.exports` for node tests). Do not import `export-utils.js` from the ES-module content scripts. `content/formatters/` is unused by production code (only `base.test.mjs` imports it).
- Adding a provider touches several files: `manifest.json` (`host_permissions`, `content_scripts.matches`, `web_accessible_resources.matches`), a new parser plus import/array entry and `getPlatformSource()` in `content/main.js`, server `VALID_SOURCES` in `app/functions/api/chats/index.js`, and branding in `app/src/components/BotAvatar.jsx` / `pages/Home.jsx`.
- Claude parsing depends on `content/claude_react_reader.js`, injected into the page and driven via `window.postMessage`.
- New content files outside the manifest globs must be added to `web_accessible_resources`, or the dynamic import will fail.

## App and API

- Data contract: `POST /api/chats` with `{title, content: [{source, message, thinking?}]}`; `source` is restricted to `user` plus supported providers and unknown fields are stripped server-side. Share URLs are `/c/:id`; raw views are `/c/:id/raw` (client) and `/api/chats/:id/raw` (plain text).
- Pages Functions in `app/functions/` are routed by file path. `functions/c/[id].js` intercepts `/c/:id` before the SPA and rewrites HTML with OG tags and server-rendered markdown via `env.ASSETS`.
- D1 binding is `DB`, database `claudeshare_db`. Config in `wrangler.toml`, schema in `database/schema.js`, Drizzle-generated migrations in `database/migrations/`.
- CORS allowlists are duplicated in `functions/api/_middleware.js` and `functions/api/utils.js`; update both. Any `chrome-extension://` or `moz-extension://` origin is allowed by prefix.
- `ChatViewer` on localhost falls back from the local origin to `PROD_API_ORIGIN` (default `https://ai.ssoggy.me`), so local testing can silently show production chats.
- Vitest has no global config: DOM tests start with `// @vitest-environment happy-dom`; new component tests need that docblock.
- No CI workflows exist; run lint and tests locally, since nothing enforces them remotely.
