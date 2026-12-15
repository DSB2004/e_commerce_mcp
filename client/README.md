# Commerce Assistant client

The Next.js client uses the server's email/OTP and session APIs and the agent's WebSocket protocol. See [AGENTS.md](./AGENTS.md) for architecture and design requirements, and [IMPLEMENTATION.md](./IMPLEMENTATION.md) for remaining integration limitations.

## Setup

Install dependencies with Bun, copy `.env.example` to `.env.local`, and set the addresses for your environment:

- `COMMERCE_SERVER_URL`: HTTP origin of the Express server, reachable from the Next.js server. The Express default is `http://localhost:3000`.
- `NEXT_PUBLIC_AGENT_WS_URL`: browser-accessible WebSocket origin of the agent, without `/chat/ws`. The agent default is `ws://localhost:8000`. Use `wss://` when the client runs over HTTPS.

Start the client on a port different from the Express server, for example `bun run dev --port 3001`. Authentication tokens are stored in HttpOnly, SameSite cookies; use HTTPS in production. The current server logs OTPs instead of delivering them by email. Login and OTP verification are at `/login` and `/verify`; `/chat` lists conversations and each conversation has a `/chat/<session-id>` URL. The email being verified is stored temporarily in the browser tab's session storage.

Run `bun run test`, `bun run lint`, and `bun run build` for the available checks. The test script requires Node.js 24 or newer for native TypeScript stripping.

## Conversation lifecycle

Server actions handle authentication and session requests to the Express server. New chats create a server session and connect to the agent. Every message is verified with the session API immediately before it is sent. Opening an unfinished conversation obtains a fresh session token and reconnects to the agent. Finished conversations are read-only. Messages are not automatically replayed after a disconnect.

The agent streams assistant text and structured tool results. Both are saved with each reply so product cards reappear when a conversation is reopened. The payment banner loads Razorpay details from the authenticated session API. The server confirms payment through the Razorpay webhook.
