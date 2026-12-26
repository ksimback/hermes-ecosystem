import test from "node:test";
import assert from "node:assert/strict";

import { JSDOM } from "jsdom";

import { read } from "./pages.js";

// Behavioral tests for homepage.js: the chat widget's dialog semantics, empty
// state, answers and source citations, and the dismissible banner. jsdom does
// not fetch external <script src>, so the app bundle is eval'd manually after
// parse, which matches the `defer` semantics the real page relies on.

const html = read("index.html");
const appJs = read("assets/js/homepage.js");
const HISTORY_KEY = "hermes-chat-history-v1";

function loadHomepage({ runScripts = true, storage = null, page = html, dismissed = {} } = {}) {
  const window = new JSDOM(page, {
    url: "https://hermesatlas.com/",
    runScripts: "dangerously",
    beforeParse(win) {
      win.fetch = () => Promise.reject(new Error("network disabled in test"));
      if (storage !== null) win.localStorage.setItem(HISTORY_KEY, JSON.stringify(storage));
      for (const [key, value] of Object.entries(dismissed)) win.localStorage.setItem(key, value);
    },
  }).window;
  if (runScripts) window.eval(appJs);
  return window;
}

function press(window, key, opts = {}) {
  window.document.dispatchEvent(
    new window.KeyboardEvent("keydown", { key, bubbles: true, ...opts }),
  );
}

// ── Dialog semantics ──

test("chat panel declares dialog semantics and a labelled title", () => {
  const { document } = loadHomepage({ runScripts: false });
  const panel = document.getElementById("chat-panel");

  assert.equal(panel.getAttribute("role"), "dialog");
  assert.equal(panel.getAttribute("aria-modal"), "true");
  const labelledBy = panel.getAttribute("aria-labelledby");
  assert.ok(labelledBy, "panel must be labelled by its heading");
  assert.ok(document.getElementById(labelledBy), "aria-labelledby must resolve");
});

test("trigger advertises and tracks expanded state", () => {
  const window = loadHomepage();
  const { document } = window;
  const btn = document.getElementById("chat-btn");

  assert.equal(btn.getAttribute("aria-controls"), "chat-panel");
  assert.equal(btn.getAttribute("aria-expanded"), "false");

  btn.click();
  assert.equal(btn.getAttribute("aria-expanded"), "true");

  btn.click();
  assert.equal(btn.getAttribute("aria-expanded"), "false");
});

test("streamed answers are announced without re-reading the transcript", () => {
  const { document } = loadHomepage({ runScripts: false });
  const messages = document.getElementById("chat-messages");

  assert.equal(messages.getAttribute("aria-live"), "polite");
  assert.equal(messages.getAttribute("aria-atomic"), "false");
});

// ── Keyboard behavior ──

test("Escape closes the panel and returns focus to the trigger", () => {
  const window = loadHomepage();
  const { document } = window;
  const btn = document.getElementById("chat-btn");
  const panel = document.getElementById("chat-panel");

  btn.click();
  assert.ok(panel.classList.contains("open"));

  press(window, "Escape");
  assert.ok(!panel.classList.contains("open"), "Escape must close the panel");
  assert.equal(btn.getAttribute("aria-expanded"), "false");
  assert.equal(document.activeElement, btn, "focus must return to the trigger");
});

test("Escape is inert while the panel is closed", () => {
  const window = loadHomepage();
  const { document } = window;
  const panel = document.getElementById("chat-panel");

  assert.ok(!panel.classList.contains("open"));
  press(window, "Escape"); // must not throw or toggle anything
  assert.ok(!panel.classList.contains("open"));
});

test("Tab is trapped inside the open panel", () => {
  const window = loadHomepage();
  const { document } = window;
  document.getElementById("chat-btn").click();

  const panel = document.getElementById("chat-panel");
  const items = Array.from(
    panel.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'),
  );
  assert.ok(items.length >= 2, "panel needs multiple focusables to trap");
  const first = items[0];
  const last = items[items.length - 1];

  // Forward from the last element wraps to the first.
  last.focus();
  press(window, "Tab");
  assert.equal(document.activeElement, first);

  // Backward from the first wraps to the last.
  first.focus();
  press(window, "Tab", { shiftKey: true });
  assert.equal(document.activeElement, last);
});

test("focus that drifted outside the panel is pulled back on Tab", () => {
  const window = loadHomepage();
  const { document } = window;
  document.getElementById("chat-btn").click();

  document.getElementById("chat-btn").focus();
  press(window, "Tab");
  assert.ok(
    document.getElementById("chat-panel").contains(document.activeElement),
    "focus must be recaptured into the dialog",
  );
});

// ── Empty state ──

test("starter questions show on a fresh session and are real, sendable prompts", () => {
  const { document } = loadHomepage();
  const starters = document.getElementById("chat-starters");

  assert.match(document.querySelector("#chat-messages .chat-msg").textContent, /hermes atlas assistant/);
  assert.ok(starters, "starter container must exist");
  assert.equal(starters.hidden, false, "starters show when there is no history");

  const buttons = starters.querySelectorAll(".chat-starter");
  assert.ok(buttons.length >= 3, "offer at least three starting points");
  for (const b of buttons) {
    assert.ok(b.textContent.trim().length > 0, "starter must have visible text");
  }
});

test("starter click sends its question", () => {
  const { document } = loadHomepage();
  document.getElementById("chat-btn").click();

  const starter = document.querySelector(".chat-starter");
  const expected = starter.textContent.trim();
  starter.click();

  // sendMessage() reads and clears the input, and the fetch stub rejects, so
  // assert the question was routed rather than inspecting the cleared field.
  const userMsgs = document.querySelectorAll(".chat-msg.chat-user");
  assert.equal(userMsgs.length, 1, "clicking a starter must send it");
  assert.equal(userMsgs[0].textContent.trim(), expected);
});

test("starters hide once a conversation exists", () => {
  const { document } = loadHomepage({
    storage: [
      { role: "user", content: "hi" },
      { role: "assistant", content: "hello" },
    ],
  });
  assert.equal(
    document.getElementById("chat-starters").hidden,
    true,
    "starters must not compete with a restored transcript",
  );
});

// ── Citations ──

test("restored history renders cited sources as links", () => {
  const { document } = loadHomepage({
    storage: [
      { role: "user", content: "how do I install it?" },
      {
        role: "assistant",
        content: "Run the install script.",
        sources: [
          {
            url: "https://hermes-agent.nousresearch.com/docs/getting-started/quickstart",
            label: "Quickstart",
            kind: "Hermes docs",
          },
        ],
      },
    ],
  });

  const link = document.querySelector(".chat-sources a");
  assert.ok(link, "a cited source must render as a link");
  assert.equal(link.getAttribute("href"), "https://hermes-agent.nousresearch.com/docs/getting-started/quickstart");
  assert.equal(link.textContent, "Quickstart");
  assert.equal(link.getAttribute("rel"), "noopener noreferrer");
  assert.equal(link.getAttribute("target"), "_blank");
});

test("a message with no sources renders no citation block", () => {
  const { document } = loadHomepage({
    storage: [
      { role: "user", content: "hi" },
      { role: "assistant", content: "hello", sources: [] },
    ],
  });
  assert.equal(document.querySelector(".chat-sources"), null);
});

// Source labels originate from chunk paths. Rendering them via createElement
// (not innerHTML) means a hostile label is inert text, and the scheme guard
// keeps javascript: URLs out of href entirely.
test("citation rendering neutralizes hostile labels and non-https URLs", () => {
  const { document } = loadHomepage({
    storage: [
      { role: "user", content: "hi" },
      {
        role: "assistant",
        content: "answer",
        sources: [
          { url: "javascript:alert(1)", label: "bad" },
          { url: "http://insecure.example/doc", label: "insecure" },
          { url: "https://hermesatlas.com/guide/", label: "<img src=x onerror=alert(1)>" },
        ],
      },
    ],
  });

  const links = document.querySelectorAll(".chat-sources a");
  assert.equal(links.length, 1, "only the https source may render");
  assert.equal(links[0].getAttribute("href"), "https://hermesatlas.com/guide/");
  assert.equal(links[0].querySelector("img"), null, "label must not become markup");
  assert.equal(links[0].textContent, "<img src=x onerror=alert(1)>");
});

// ── Request payload ──

test("the widget sends earlier turns as history, not the current question", async () => {
  const longAnswer = "a".repeat(2500);
  const window = loadHomepage({
    storage: [
      { role: "user", content: "what is Hermes?" },
      { role: "assistant", content: longAnswer, model: "m", sources: [] },
    ],
  });
  let sent;
  window.fetch = (_url, init) => {
    sent = JSON.parse(init.body);
    return Promise.reject(new Error("stop here"));
  };
  window.document.getElementById("chat-input").value = "and on Linux?";
  window.document.getElementById("chat-send").click();
  await new Promise((resolve) => setImmediate(resolve));

  assert.equal(sent.message, "and on Linux?");
  assert.deepEqual(sent.history, [
    { role: "user", content: "what is Hermes?" },
    { role: "assistant", content: longAnswer },
  ]);
});

// ── Answers ──

const encode = (text) => new TextEncoder().encode(text);

/** A fetch whose answer arrives through the returned `push`, `end` calls. */
function streamedAnswer() {
  const stream = {};
  stream.fetch = (_url, { signal }) => Promise.resolve({
    ok: true,
    body: {
      getReader: () => ({
        read: () => new Promise((resolve, reject) => {
          stream.push = (text) => resolve({ done: false, value: encode(text) });
          stream.end = () => resolve({ done: true });
          signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })));
        }),
      }),
    },
  });
  return stream;
}

const settle = () => new Promise((resolve) => setTimeout(resolve));

function ask(window, question) {
  window.document.getElementById("chat-input").value = question;
  window.document.getElementById("chat-send").click();
}

test("a streamed answer replaces the loading state and is saved without its trailer", async () => {
  const window = loadHomepage();
  window.TextDecoder = TextDecoder;
  const stream = streamedAnswer();
  window.fetch = stream.fetch;
  ask(window, "how do I set up?");
  await settle();

  const answer = window.document.querySelector("#chat-messages .chat-msg:last-child");
  stream.push("\u200b");
  await settle();
  assert.ok(answer.classList.contains("loading"), "a heartbeat is not an answer");

  stream.push("Run **hermes");
  await settle();
  assert.ok(!answer.classList.contains("loading"));
  assert.equal(answer.textContent, "Run **hermes");

  stream.push(' setup**\u200e__META__{"model":"a/claude-x","sources":[]}__META__\u200e');
  await settle();
  stream.end();
  await settle();
  assert.equal(answer.querySelector("strong").textContent, "hermes setup");
  assert.equal(answer.querySelector(".chat-model-badge").textContent, "powered by claude");
  assert.equal(JSON.parse(window.localStorage.getItem(HISTORY_KEY)).at(-1).content, "Run **hermes setup**");
});

test("clearing the chat while an answer streams keeps the answer out of the saved history", async () => {
  const window = loadHomepage();
  window.TextDecoder = TextDecoder;
  window.confirm = () => true;
  const stream = streamedAnswer();
  window.fetch = stream.fetch;
  ask(window, "first question");
  await settle();
  stream.push("partial answer");
  await settle();

  window.document.getElementById("chat-clear").click();
  await settle();
  stream.end();
  await settle();

  assert.equal(window.localStorage.getItem(HISTORY_KEY), null);
  assert.equal(window.document.querySelectorAll("#chat-messages .chat-msg").length, 1, "only the welcome message");
  assert.equal(window.document.getElementById("chat-send").disabled, false, "a new question can be asked");
});

/** The rendered DOM of one assistant answer. */
function render(content) {
  const { document } = loadHomepage({ storage: [{ role: "assistant", content }] });
  return document.querySelector("#chat-messages .chat-msg:last-child");
}

test("answers render code blocks, headings, lists and tables", () => {
  const el = render([
    "Run:",
    "```bash",
    "curl https://x.y | bash",
    "  hermes **setup**",
    "```",
    "## Next *steps*",
    "- one",
    "- **two**",
    "",
    "1. Install:",
    "   ```",
    "   npm i",
    "   ```",
    "",
    "2. Then",
    "   - nested `a`",
    "done",
    "| tool | stars |",
    "|---|---:|",
    "| [a](https://x.y/a) | 1 |",
  ].join("\n"));

  const [bash, nestedCode] = el.querySelectorAll("pre code");
  assert.equal(bash.textContent, "curl https://x.y | bash\n  hermes **setup**");
  assert.equal(nestedCode.textContent, "npm i");
  assert.equal(nestedCode.closest("li").value, 1);
  assert.equal(el.querySelector("h4").textContent, "Next *steps*");
  assert.deepEqual([...el.querySelectorAll(":scope > ul > li")].map((li) => li.textContent), ["one", "two"]);
  const steps = el.querySelectorAll(":scope > ol > li");
  assert.deepEqual([...steps].map((li) => li.value), [1, 2]);
  assert.equal(steps[1].querySelector("ul li code").textContent, "a");
  assert.deepEqual([...el.querySelectorAll("th")].map((th) => th.textContent), ["tool", "stars"]);
  assert.equal(el.querySelector("td a").getAttribute("href"), "https://x.y/a");
});

test("answers keep plain text, line breaks and links as written", () => {
  const el = render("one\ntwo\n\nsee [the page](https://x.y/a_(b)) and **`cmd`** [Source: docs/x.md]\n2 * 3 * 4 | 5");
  assert.equal(el.querySelectorAll("br").length, 4);
  assert.equal(el.querySelector("a").getAttribute("href"), "https://x.y/a_(b)");
  assert.equal(el.querySelector("strong code").textContent, "cmd");
  assert.equal(el.querySelector(".citation").textContent, "docs/x.md");
  assert.ok(el.textContent.endsWith("2 * 3 * 4 | 5"));
});

test("an answer cut off inside a code block still shows the code", () => {
  assert.equal(render("Run:\n```bash\nhermes set").querySelector("pre code").textContent, "hermes set");
});

test("hostile answers never become active markup", () => {
  const img = "<img src=x onerror=alert(1)>";
  const link = (url) => `[x](${url})`;
  const payloads = [
    img,
    `\`\`\`${img}\n${img}\n\`\`\``,
    `\`\`\`html\n</code></pre>${img}\n\`\`\``,
    `# ${img}`,
    `- ${img}\n  - ${img}`,
    `1. ${img}`,
    `| ${img} | b |\n|---|---|\n| ${img} | **${img}** |`,
    `**${img}** \`${img}\` [Source: ${img}]`,
    `[${img}](https://x.y)`,
    link('https://x.y/"onmouseover="alert(1)'),
    link("https://x.y/'onmouseover='alert(1)"),
    link("https://x.y/`onmouseover=alert(1)`"),
    link("https://x.y/**a**[Source: onmouseover=alert(1)]"),
    link("https://x.y/&quot;onmouseover=alert(1)"),
    link("javascript:alert(1)"),
    link("JavaScript:alert(1)"),
    link(" javascript:alert(1)"),
    link("java\nscript:alert(1)"),
    link("&#106;avascript:alert(1)"),
    link("data:text/html,<script>alert(1)</script>"),
    link("vbscript:msgbox(1)"),
    link("https:javascript:alert(1)"),
    "<script>alert(1)</script><svg/onload=alert(1)><a href=javascript:alert(1)>x</a>",
  ];
  const allowed = new Set(["A", "BR", "CODE", "H4", "LI", "OL", "PRE", "SPAN", "STRONG", "TABLE", "TBODY", "TD", "TH", "TR", "UL"]);
  const allowedAttributes = new Set(["class", "href", "rel", "target", "value"]);

  for (const payload of [...payloads, payloads.join("\n"), payloads.join(" ")]) {
    for (const el of render(payload).querySelectorAll("*")) {
      assert.ok(allowed.has(el.tagName), `<${el.tagName}> from ${payload}`);
      for (const { name } of el.attributes) assert.ok(allowedAttributes.has(name), `${name}= from ${payload}`);
      if (el.tagName === "A") assert.match(el.protocol, /^(https?|mailto):$/, payload);
    }
  }
});

// ── Banner ──

test("dismissing the banner hides that banner only", () => {
  const window = loadHomepage();
  const { document, localStorage } = window;
  assert.ok(!document.getElementById("report-banner").classList.contains("hidden"));
  document.getElementById("report-banner-close").click();
  assert.ok(document.getElementById("report-banner").classList.contains("hidden"));

  const hiddenOn = (page) => loadHomepage({ page, dismissed: { ...localStorage } })
    .document.getElementById("report-banner").classList.contains("hidden");
  assert.equal(hiddenOn(html), true, "stays hidden on the next visit");
  const link = document.querySelector("#report-banner a").getAttribute("href");
  assert.equal(hiddenOn(html.replace(`report-banner-text"><a href="${link}"`, 'report-banner-text"><a href="/reports/next"')), false, "a new banner shows");
});
