import test from "node:test";
import assert from "node:assert/strict";

import handler from "../api/subscribe.js";
import { responseRecorder } from "./response-recorder.js";

// Redis is not configured here, so the rate limiter fails open.

async function call(body, { method = "POST", type = "application/json" } = {}) {
  const res = responseRecorder();
  await handler({ method, headers: { "content-type": type }, body }, res);
  return res;
}

async function withUpstream(status, run) {
  const realFetch = globalThis.fetch;
  let sent;
  globalThis.fetch = async (_url, init) => {
    sent = JSON.parse(init.body);
    return new Response("{}", { status });
  };
  process.env.BEEHIIV_API_KEY = "test-key";
  try {
    return { res: await run(), sent };
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.BEEHIIV_API_KEY;
  }
}

test("a valid signup is forwarded with a normalised address", async () => {
  const { res, sent } = await withUpstream(201, () => call({ email: " Reader@Example.com " }));
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { ok: true });
  assert.equal(sent.email, "reader@example.com");
});

test("bad input and upstream failures return a JSON error", async () => {
  const invalid = await withUpstream(201, () => call({ email: "nope" }));
  assert.equal(invalid.res.statusCode, 400);
  assert.equal(invalid.sent, undefined, "nothing is sent upstream");

  const failed = await withUpstream(500, () => call({ email: "reader@example.com" }));
  assert.equal(failed.res.statusCode, 502);
  assert.equal(failed.res.body.ok, false);

  const get = await call({}, { method: "GET" });
  assert.equal(get.statusCode, 405);
  assert.equal(get.headers["Cache-Control"], "no-store");
});

test("bodies another website can send without a preflight are refused", async () => {
  for (const [type, body] of [
    ["text/plain", '{"email":"victim@example.com"}'],
    ["application/x-www-form-urlencoded", { email: "victim@example.com" }],
    ["multipart/form-data; boundary=x", { email: "victim@example.com" }],
  ]) {
    const { res, sent } = await withUpstream(201, () => call(body, { type }));
    assert.equal(res.statusCode, 415, type);
    assert.equal(sent, undefined, "nothing is sent upstream");
  }
  const { res } = await withUpstream(201, () =>
    call({ email: "reader@example.com" }, { type: "application/json; charset=utf-8" }));
  assert.equal(res.statusCode, 200);
});

test("malformed JSON is a 400, not a crash", async () => {
  const res = responseRecorder();
  await handler({
    method: "POST",
    headers: { "content-type": "application/json" },
    get body() { throw new Error("Invalid JSON"); },
  }, res);
  assert.equal(res.statusCode, 400);
  assert.equal((await withUpstream(201, () => call(null))).res.statusCode, 400);
});
