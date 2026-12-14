# Client implementation checklist

- [x] Inspect the scaffold and authentication, session, agent, checkout and payment contracts.
- [x] Establish theme, shadcn components, providers and server actions.
- [x] Implement email/OTP authentication and token refresh using server-side HttpOnly cookies.
- [x] Implement conversation history, session creation and session verification before every query.
- [x] Implement the agent WebSocket lifecycle, text streaming and session termination.
- [ ] Render supported structured commerce and payment data when the agent exposes it.
- [ ] Verify accessibility, responsive layouts, lint, types, build and available integration scenarios. Mock-backed sign-in, session and text chat are covered; live service and payment verification remain.

## Contract observations

- The server issues six-digit OTPs but currently logs them instead of delivering email.
- The server accepts an access/refresh token pair and refreshes an expired access token.
- Session creation returns a session ID and token; history contains ordered message/response pairs. The validation endpoint can renew expired session tokens, but the client must not rely on renewal.
- The agent accepts `{query, session_token}` over `/chat/ws?session=<id>`, streams text events, and sends `SESSION_ENDED` after payment. It does not currently expose structured tool results or Razorpay order details as WebSocket events, so reliable product cards and payment initialization cannot be implemented from the current protocol.
- Session records have no title or completion status, and session validation does not check payment completion. Historical sessions cannot safely be resumed based on these APIs alone.
- For the same reason, a disconnected session is not automatically reopened: payment could have completed while its socket was offline.
