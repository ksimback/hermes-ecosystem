import test from "node:test";
import assert from "node:assert/strict";
import { marked } from "marked";
import { fetchReadme } from "../lib/github.js";

async function readmeFrom(t, respond) {
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () => respond(++calls));
  try {
    return { text: await fetchReadme("o", "r", {}), calls };
  } catch (error) {
    return { error, calls };
  }
}

test("only a 404 means the project has no README", async (t) => {
  const { text, calls } = await readmeFrom(t, () => new Response("", { status: 404 }));
  assert.equal(text, null);
  assert.equal(calls, 1);
});

test("a brief failure is retried", async (t) => {
  const { text } = await readmeFrom(t, (call) => {
    if (call === 1) return new Response("", { status: 502 });
    if (call === 2) throw new TypeError("fetch failed");
    return new Response("# Hi");
  });
  assert.equal(text, "# Hi");
});

test("a lasting failure throws instead of looking like a missing README", async (t) => {
  const { error, calls } = await readmeFrom(t, () => new Response("", { status: 403 }));
  assert.match(error?.message || "", /README for o\/r: HTTP 403/);
  assert.equal(calls, 3);
});

test("a long README is cut between blocks and keeps a working link", async (t) => {
  const cases = {
    "in a code fence": "intro\n\n```sh\n" + "echo one two three\n\n".repeat(4000) + "```\n",
    "in prose": "some words [a link](https://example.com/page) here.\n\n".repeat(2000),
    "with CRLF line ends": "some words [a link](https://example.com/page) here.\r\n\r\n".repeat(2000),
  };
  for (const [name, readme] of Object.entries(cases)) {
    await t.test(name, async (t) => {
      const { text } = await readmeFrom(t, () => new Response(readme));
      assert.ok(text.length < 50_300);
      const [kept] = text.split("\n\n---\n\n*README truncated");
      assert.ok(readme.startsWith(kept.replace(/\n```$/, "")));
      const html = marked.parse(text);
      assert.match(html, /<a href="https:\/\/github\.com\/o\/r#readme">Continue reading on GitHub<\/a>/);
      if (name !== "in a code fence") assert.match(kept, /here\.$/);
    });
  }
});
