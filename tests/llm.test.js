import assert from "node:assert/strict";
import test from "node:test";

import {
  callLLM,
  callLLMJSON,
  chatRequestBody,
  PRIMARY_MODEL,
  FALLBACK_MODELS,
} from "../lib/llm.js";

function llmResponse(content) {
  return {
    ok: true,
    async json() {
      return { choices: [{ message: { content } }] };
    },
  };
}

test("callLLMJSON regenerates truncated JSON", async () => {
  const responses = [
    llmResponse('{"summary":"truncated'),
    llmResponse('{"summary":"complete"}'),
  ];
  let calls = 0;
  const result = await withFetch(
    async () => responses[calls++],
    () => callLLMJSON({ system: "system", user: "user", apiKey: "test", jsonRetryDelaysMs: [0, 0] }),
  );
  assert.deepEqual(result, { summary: "complete" });
  assert.equal(calls, 2);
});

test("callLLMJSON fails after bounded regeneration attempts", async () => {
  let calls = 0;
  await withFetch(
    async () => {
      calls++;
      return llmResponse('{"still":"truncated');
    },
    () => assert.rejects(
      callLLMJSON({ system: "system", user: "user", apiKey: "test", jsonRetryDelaysMs: [0, 0] }),
      /Failed to parse JSON from LLM response/,
    ),
  );
  assert.equal(calls, 3);
});

function errorResponse(status, body = "upstream error") {
  return { ok: false, status, async text() { return body; } };
}

async function withFetch(impl, fn) {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = impl;
  try {
    return await fn();
  } finally {
    globalThis.fetch = originalFetch;
  }
}

test("callLLM falls back to the next model client-side, one model per request", async () => {
  const sent = [];
  const result = await withFetch(
    async (_url, init) => {
      const body = JSON.parse(init.body);
      sent.push(body);
      return sent.length === 1 ? errorResponse(503) : llmResponse("from fallback");
    },
    () => callLLM({ system: "s", user: "u", apiKey: "test" }),
  );

  assert.equal(result, "from fallback");
  assert.deepEqual(sent.map((b) => b.model), [PRIMARY_MODEL, FALLBACK_MODELS[0]]);
  // The Portal rejects a `models` array ("Model parameter is required").
  assert.ok(sent.every((b) => !("models" in b)));
});

test("callLLM falls back when a model returns empty content", async () => {
  let calls = 0;
  const result = await withFetch(
    async () => (++calls === 1 ? llmResponse("") : llmResponse("second")),
    () => callLLM({ system: "s", user: "u", apiKey: "test" }),
  );
  assert.equal(result, "second");
  assert.equal(calls, 2);
});

test("callLLM falls back when the primary times out or drops the connection", async () => {
  const sent = [];
  const result = await withFetch(
    async (_url, init) => {
      sent.push(JSON.parse(init.body).model);
      if (sent.length === 1) throw new DOMException("The operation timed out", "TimeoutError");
      return llmResponse("from fallback");
    },
    () => callLLM({ system: "s", user: "u", apiKey: "test" }),
  );
  assert.equal(result, "from fallback");
  assert.deepEqual(sent, [PRIMARY_MODEL, FALLBACK_MODELS[0]]);
});

test("callLLM retries a rate-limited primary even when the fallback model is gone", async () => {
  let calls = 0;
  const result = await withFetch(
    async () => {
      calls++;
      if (calls === 1) return errorResponse(429);
      if (calls === 2) return errorResponse(404);
      return llmResponse("second round");
    },
    () => callLLM({ system: "s", user: "u", apiKey: "test" }),
  );
  assert.equal(result, "second round");
  assert.equal(calls, 3);
});

test("callLLM does not retry when every model rejects the request", async () => {
  let calls = 0;
  await withFetch(
    async () => {
      calls++;
      return errorResponse(400);
    },
    () => assert.rejects(callLLM({ system: "s", user: "u", apiKey: "test" }), (err) => err.status === 400),
  );
  assert.equal(calls, 2);
});

test("callLLM fails loud on out-of-funds instead of masking it with a fallback", async () => {
  let calls = 0;
  await withFetch(
    async () => {
      calls++;
      return errorResponse(402, "out of funds");
    },
    () =>
      assert.rejects(
        callLLM({ system: "s", user: "u", apiKey: "test" }),
        (err) => err.status === 402 && /out of funds/.test(err.message),
      ),
  );
  assert.equal(calls, 1);
});

test("chatRequestBody disables reasoning by default", () => {
  const body = chatRequestBody(PRIMARY_MODEL, { max_tokens: 100 });
  assert.deepEqual(body.reasoning, { enabled: false });
  assert.equal(body.max_tokens, 100);
});

test("chatRequestBody never disables reasoning on a reasoning-mandatory model", () => {
  const body = chatRequestBody("stepfun/step-5-preview", { max_tokens: 100 });
  // `enabled: false` is an HTTP 400 on this endpoint; exclude keeps the
  // thinking out of `content`, headroom keeps it from eating the budget.
  assert.deepEqual(body.reasoning, { effort: "low", exclude: true });
  assert.ok(body.max_tokens > 100);
});

test("onModel names the model that answered", async () => {
  const used = [];
  await withFetch(
    async (_url, init) =>
      JSON.parse(init.body).model === PRIMARY_MODEL ? errorResponse(404) : llmResponse("ok"),
    () => callLLM({ system: "s", user: "u", apiKey: "test", onModel: (model) => used.push(model) }),
  );
  assert.deepEqual(used, [FALLBACK_MODELS[0]]);
});
