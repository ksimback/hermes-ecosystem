import test from "node:test";
import assert from "node:assert/strict";

import handler from "../api/subscribe.js";

// Redis is not configured here, so the rate limiter fails open.

function call(body, method = "POST") {
  const res = {
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
  };
  return handler({ method, headers: {}, body }, res).then(() => res);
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

  assert.equal((await call({}, "GET")).statusCode, 405);
});
