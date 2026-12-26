import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { workflowScript } from "./helpers.js";

const FILE = "validate-repo-suggestion.yml";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const quiet = { log() {} };
const context = { repo: { owner: "ksimback", repo: "hermes-ecosystem" } };

function coreRecorder() {
  return { outputs: {}, setOutput(k, v) { this.outputs[k] = v; }, setFailed(message) { this.failed = message; } };
}

async function createPr({ warnings, openPulls = [] }) {
  const calls = [];
  const record = (name, data) => async (args) => { calls.push({ name, args }); return { data }; };
  const github = {
    graphql: async () => ({ repository: { pullRequest: {
      mergeStateStatus: "CLEAN", mergeable: "MERGEABLE", isDraft: false,
      commits: { nodes: [{ commit: { statusCheckRollup: null } }] },
    } } }),
    rest: {
      repos: {
        getContent: async () => ({ data: { sha: "f", content: Buffer.from("[]").toString("base64") } }),
        createOrUpdateFileContents: record("write"),
      },
      git: { getRef: async () => ({ data: { object: { sha: "m" } } }), deleteRef: record("deleteRef"), createRef: record("createRef") },
      pulls: { list: async () => ({ data: openPulls }), create: record("createPull", { number: 7 }) },
      issues: { addLabels: record("addLabels"), createComment: record("comment"), update: record("updateIssue"), create: record("createIssue") },
      actions: { createWorkflowDispatch: record("dispatch") },
    },
  };
  const core = coreRecorder();
  await workflowScript(FILE, "Create PR to add repo (if passed)")({
    github, context, core, console: quiet, setTimeout,
    require: createRequire(import.meta.url),
    getOctokit: () => ({ rest: { pulls: { merge: record("merge", { merged: true }) } } }),
    process: { env: {
      REPO_OWNER: "o", REPO_NAME: "r", REPO_STARS: "0", REPO_DESC: "A tool", REPO_HTML_URL: "https://github.com/o/r",
      REPO_CATEGORY: "Developer Tools", INFERRED_CATEGORY: "Developer Tools", SOURCE_ISSUE_NUMBER: "5",
      HAS_WARNINGS: warnings, GITHUB_WORKSPACE: ROOT, MERGE_TOKEN: "t",
    } },
  });
  assert.equal(core.failed, undefined);
  return { names: calls.map((c) => c.name), calls };
}

test("a submission with warnings becomes a draft PR and is never merged", async () => {
  const { names, calls } = await createPr({ warnings: "true" });
  assert.equal(calls.find((c) => c.name === "createPull").args.draft, true);
  assert.ok(!names.includes("merge"));
  assert.ok(!names.includes("dispatch"));
  assert.ok(!names.includes("updateIssue"), "the source issue stays open");
});

test("a missing warnings output fails safe to review", async () => {
  const { names } = await createPr({ warnings: "" });
  assert.ok(!names.includes("merge"));
});

test("re-validating a submission under review keeps its open PR", async () => {
  const { names } = await createPr({ warnings: "true", openPulls: [{ number: 7 }] });
  assert.deepEqual(names, []);
});

test("a clean submission still merges and rebuilds the site", async () => {
  const { names, calls } = await createPr({ warnings: "false" });
  assert.equal(calls.find((c) => c.name === "createPull").args.draft, false);
  assert.ok(names.includes("merge"));
  assert.ok(names.includes("dispatch"));
});
