# Chatbot App

React + TypeScript (Vite) app with a public home page, login, a protected dashboard and a chat window, built against the shared mock API.

- Live: _add the deployed URL here_
- Repo: _add the GitHub URL here_

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (Vitest)
npm run build      # type-check + production build into dist/
```

The API base URL defaults to the task's Railway host. To change it, copy `.env.example` to `.env` and edit `VITE_API_BASE_URL`.
Log in with `candidate-<yourname>` / `password123`.

## Deploy

`vercel.json` and `public/_redirects` (Netlify / Cloudflare Pages) rewrite all paths to `index.html`, so refreshing on `/chat` works. Build command `npm run build`, output directory `dist`.

## Structure

```
src/api/        client.ts (Axios + interceptors), services.ts (all endpoint calls), parsers.ts
src/auth/       tokenStore (token outside React), useAuth, ProtectedRoute
src/hooks/      useAsync (loading/error/retry), chatStore (send state), useChat
src/pages/      Home, Login, Dashboard, Chat
src/components/ Layout, MessageBubble, StatGrid, Feedback (spinner, error + Retry)
src/types/      interfaces for every API shape
```

Components never call Axios; pages go through `services.ts`.

## How the required behaviour is handled

- **Auth:** the token is kept in `localStorage`. A request interceptor adds `Authorization: Bearer <token>`.
- **401:** a response interceptor clears the token on a 401 from any protected request. The route guard subscribes to the token, so the user is redirected to `/login` immediately, with a "session expired" notice. A 401 from the login call itself (wrong password) is not treated as expiry, and a late 401 for an old token cannot log out a fresh session.
- **Errors:** every request failure shows the server's `message` (or a network message) with a Retry button. Idempotent GETs are retried once automatically on network/5xx errors.
- **Chat 500s:** chat POSTs are never retried automatically (a retry could duplicate a message); the user presses Retry. The unsent message stays visible, is kept in `sessionStorage`, and survives the forced re-login after the 401. If the server stored it before failing, it is not shown twice.
- **Chat UI:** auto-scroll, typing indicator, Enter to send (Shift+Enter for a new line), send disabled while loading or when empty, history loaded from `/api/messages` (so it survives refresh), focus returns to the input, labels and `aria-live` log for screen readers.
- **Streaming:** the reply is revealed word by word on the client (the simulated option from the brief).
- **Layout:** CSS Grid and Flexbox, no UI library, light and dark themes.

## Tests

Seven cases across three files: the Axios interceptors (token header, 401 sign-out, login 401 is not expiry, GET retried but chat POST not), the route guard (redirect, and redirect on live expiry) and the message bubble.

## Honest trade-offs and gaps

- **I could not reach the live API while building** (the build environment blocked the host), and the brief does not document the shapes of `/api/public/home`, `/api/dashboard` or `/api/messages`. The types in `src/types/api.ts` are my own models, and `src/api/parsers.ts` tolerantly maps likely field names onto them (for example stats as an array or an object, history as one message per item or `{message, reply}` pairs). If the real shapes differ, only `parsers.ts` needs changing, and an unrecognised response shows a clear error rather than crashing. **Check the three pages against the real API first.**
- I tested end to end in a real browser against a local mock that follows the brief (delays, a 500, the 5th-request 401), not against the real server.
- Streaming is simulated on the client; `POST /api/chat/stream` (SSE) is not wired up. To add it: `fetch` with the Bearer header, read `response.body` and append chunks to the bot message.
- The token is in `localStorage`, which is simple but readable by any script on the page. A real app would use an httpOnly cookie set by the server.
- Tests cover the API layer, guard and one component; there are no page-level tests.
