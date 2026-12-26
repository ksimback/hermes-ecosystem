import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { runScript } from "./script-sandbox.js";

const text = (word) => `${word} `.repeat(30);

const files = {
  "data/use-cases.json": [],
  "data/repos.json": [],
  "research/27-release-v0.8.0.md":
    "# Hermes Agent v0.8.0 Release Notes\n\n**Version:** v0.8.0\n**Published:** 2026-04-08T00:00:00Z\n**Source:** https://example.com\n",
  "research/note.md": `# Note\n\n${text("alpha")}\n\n## Copy\n\n${text("beta")}`,
  "research/archive/old.md": `# Old\n\n${text("archived")}`,
  "drafts/guide-memory.md": `# Memory\n\n${text("memory")}`,
};

const embed = (url, body) => ({ json: { data: body.input.map(() => ({ embedding: Array(512).fill(0.5) })) } });

test("build-chunks embeds research and guides without a repos/ folder, and skips the archive", (t) => {
  const run = runScript(t, "build-chunks.js", { files, respond: embed });
  assert.equal(run.status, 0, run.output);
  const sources = new Set(run.readJson("data/chunks-meta.json").chunks.map((c) => c.source));
  assert.deepEqual([...sources].sort(), ["guide/memory/", "research/27-release-v0.8.0.md", "research/note.md"]);
});

test("build-chunks reuses stored vectors for unchanged text and embeds only new text", (t) => {
  const first = runScript(t, "build-chunks.js", { files, respond: embed });
  const second = runScript(t, "build-chunks.js", {
    files: {
      ...files,
      "data/chunks-meta.json": first.read("data/chunks-meta.json"),
      "data/embeddings.bin": fs.readFileSync(path.join(first.root, "data/embeddings.bin")),
      "research/new.md": `# New\n\n${text("gamma")}`,
    },
    respond: embed,
  });
  assert.equal(second.status, 0, second.output);
  assert.deepEqual(second.requests.flatMap((r) => r.body.input), [`# New\n\n${text("gamma")}`.trim()]);
});

test("an embedding request that can never succeed is not retried", (t) => {
  const run = runScript(t, "build-chunks.js", { files, respond: () => ({ status: 401, text: "bad key" }) });
  assert.equal(run.status, 1);
  assert.match(run.output, /Embedding API 401: bad key/);
  assert.equal(run.requests.length, 1);
});

test("server errors and malformed bodies are retried five times", (t) => {
  const failing = runScript(t, "build-chunks.js", { files, respond: () => ({ status: 503, text: "busy" }) });
  assert.equal(failing.status, 1);
  assert.equal(failing.requests.length, 5);

  const malformed = runScript(t, "build-chunks.js", { files, respond: () => ({ json: { error: "quota" } }) });
  assert.equal(malformed.status, 1);
  assert.match(malformed.output, /missing \.data array/);
  assert.equal(malformed.requests.length, 5);
});
