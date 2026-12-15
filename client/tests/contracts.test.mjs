import test, { mock } from "node:test";
import assert from "node:assert/strict";

let request;
mock.module(new URL("../src/actions/session/request.ts", import.meta.url), { namedExports: { sessionRequest: (...args) => request(...args) } });
const { listSessionsAction } = await import("../src/actions/session/list.ts");
const { getSessionAction } = await import("../src/actions/session/get.ts");
const { createSessionAction } = await import("../src/actions/session/create.ts");
const { validateSessionAction } = await import("../src/actions/session/validate.ts");
const { parseAgentEvent } = await import("../src/utils/agent.ts");

function token(exp) { return `header.${Buffer.from(JSON.stringify({ exp })).toString("base64url")}.signature`; }

test("session validation checks the server every time and rejects renewal or expiry", async () => {
  const sessionToken = token(Math.floor(Date.now() / 1000) + 60);
  let calls = 0;
  request = async (path, method, body) => {
    calls++;
    assert.equal(path, "/validate"); assert.equal(method, "POST");
    assert.deepEqual(body, { session_id: "session_abc", session_token: sessionToken });
    return { ok: true, data: { session_id: "session_abc", session_token: calls === 3 ? "renewed" : sessionToken } };
  };
  assert.equal((await validateSessionAction("session_abc", sessionToken)).ok, true);
  assert.equal((await validateSessionAction("session_abc", sessionToken)).ok, true);
  assert.equal((await validateSessionAction("session_abc", sessionToken)).ok, false);
  assert.equal((await validateSessionAction("session_abc", token(1))).ok, false);
  assert.equal(calls, 3);
  request = async () => ({ ok: false, status: 401, message: "Invalid session token" });
  const rejected = await validateSessionAction("session_abc", sessionToken);
  assert.equal(rejected.ok, false);
  assert.equal(rejected.status, 401);
});

test("session actions validate and shape backend responses", async () => {
  request = async () => ({ ok: true, data: [{ id: "session_a", created_at: "2026-12-10T00:00:00Z", user_id: "private" }] });
  assert.deepEqual((await listSessionsAction()).data, [{ id: "session_a", created_at: "2026-12-10T00:00:00Z" }]);
  request = async () => ({ ok: true, data: { session_token: token(Math.floor(Date.now() / 1000) + 60), messages: [{ id: "message_a", message: "Hi", response: "Hello" }] } });
  assert.deepEqual((await getSessionAction("session_a")).data.map((item) => item.role), ["user", "assistant"]);
  request = async () => ({ ok: true, data: { messages: [{ id: "message_a", message: "Hi", response: 3 }] } });
  assert.equal((await getSessionAction("session_a")).ok, false);
  assert.equal((await getSessionAction("../invalid")).ok, false);
  const sessionToken = token(Math.floor(Date.now() / 1000) + 60);
  request = async () => ({ ok: true, data: { session_id: "session_a", session_token: sessionToken } });
  assert.equal((await createSessionAction()).data.token, sessionToken);
  request = async () => ({ ok: true, data: { session_id: "session_a", session_token: "bad" } });
  assert.equal((await createSessionAction()).ok, false);
});

test("agent events accept only supported shapes", () => {
  assert.deepEqual(parseAgentEvent({ type: "token", content: "hello" }), { type: "token", content: "hello" });
  assert.equal(parseAgentEvent({ type: "token", content: { unsafe: true } }), null);
  assert.equal(parseAgentEvent({ type: "alert", code: "UNRECOGNIZED" }), null);
  assert.equal(parseAgentEvent(null), null);
});
