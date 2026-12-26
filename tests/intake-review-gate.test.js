import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { coreRecorder, workflowScript } from "./helpers.js";

const FILE = "validate-repo-suggestion.yml";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const quiet = { log() {} };
const context = { repo: { owner: "ksimback", repo: "hermes-ecosystem" } };
const encoded = (value) => Buffer.from(JSON.stringify(value)).toString("base64");

function recorder() {
  const calls = [];
  const record = (name, data) => async (args) => {
    calls.push({ name, args });
    return { data: typeof data === "function" ? data(args) : data };
  };
  return { calls, record };
}

async function runGate(issue) {
  const core = coreRecorder();
  const data = { number: 5, state: "open", title: "[Repo] ", body: "", labels: [], user: { type: "User" }, ...issue };
  await workflowScript(FILE, "Decide whether this issue is a repo submission")({
    core, context, console: quiet,
    github: { rest: { issues: { get: async () => ({ data }) } } },
    process: { env: { SOURCE_ISSUE_NUMBER: "5", GITHUB_WORKSPACE: ROOT } },
  });
  return { ...core.outputs, failed: core.failed };
}

const suggestion = [{ name: "repo-suggestion" }];

test("the gate validates one-repo submissions and splits several", async () => {
  const one = await runGate({ body: "https://github.com/Foo/Bar\n\n### Suggested Category\n\nDeveloper Tools", labels: suggestion });
  assert.deepEqual([one.should_run, one.multi_repo, one.owner, one.repo, one.category], ["true", "false", "Foo", "Bar", "Developer Tools"]);
  const two = await runGate({ body: "https://github.com/a/b and https://github.com/c/d" });
  assert.deepEqual([two.should_run, two.multi_repo], ["false", "true"]);
});

test("the gate ignores closed issues and issues that are not submissions", async () => {
  const links = "https://github.com/a/b https://github.com/c/d";
  for (const issue of [
    { state: "closed", body: "https://github.com/a/b", labels: suggestion },
    { title: "[Bug] Two broken pages", body: links },
    { title: "[Workflow] GitHub stars refresh failed", body: links, labels: [{ name: "workflow-issue" }] },
  ]) {
    assert.deepEqual(await runGate(issue), { failed: undefined }, issue.title);
  }
});

test("a labelled submission without a repo URL fails", async () => {
  assert.match((await runGate({ body: "no link", labels: suggestion })).failed, /No valid GitHub URL/);
});

test("the splitter compares whole repo names, then validates every child in one run", async () => {
  const { calls, record } = recorder();
  let next = 20;
  await workflowScript(FILE, "Split multi-repo suggestion into atomic issues")({
    context, core: coreRecorder(), console: quiet,
    github: {
      paginate: async () => [
        { number: 9, title: "[Repo] ", body: "https://github.com/foo/bar-plus", labels: [], user: {} },
        { number: 10, title: "[Repo] ", body: "https://github.com/Dup/One.git", labels: [], user: {} },
        { number: 11, title: "[Workflow] failed", body: "https://github.com/foo/bar https://github.com/c/d", labels: [{ name: "ops" }], user: {} },
      ],
      rest: {
        repos: { getContent: async () => ({ data: { content: encoded([{ owner: "Known", repo: "Repo" }]) } }) },
        issues: { create: record("create", () => ({ number: next++ })), createComment: record("comment"), update: record("update") },
        actions: { createWorkflowDispatch: record("dispatch") },
      },
    },
    process: { env: {
      SOURCE_ISSUE_NUMBER: "5", GITHUB_WORKSPACE: ROOT,
      SUBMITTED_REPOS: JSON.stringify(["foo/bar", "dup/one", "known/repo", "c/d"].map((key) => ({ key, url: `https://github.com/${key}` }))),
    } },
  });
  const created = calls.filter((c) => c.name === "create").map((c) => c.args.title);
  assert.deepEqual(created, ["[Repo] foo/bar (split from #5)", "[Repo] c/d (split from #5)"]);
  const dispatches = calls.filter((c) => c.name === "dispatch");
  assert.equal(dispatches.length, 1);
  assert.deepEqual(dispatches[0].args.inputs, { issue_number: "20,21" });
  assert.match(calls.find((c) => c.name === "comment").args.body, /dup\/one \(tracked in #10\)/);
});

async function fetchMetadata(getRepo) {
  const { calls, record } = recorder();
  const core = coreRecorder();
  await workflowScript(FILE, "Fetch repo metadata from GitHub API")({
    context, core, console: quiet,
    github: { rest: {
      repos: { get: async () => ({ data: getRepo() }), getReadme: async () => { throw new Error("none"); } },
      issues: { createComment: record("comment") },
    } },
    process: { env: { SOURCE_ISSUE_NUMBER: "5", REPO_OWNER: "o", REPO_NAME: "r" } },
  });
  return { outputs: core.outputs, failed: core.failed, comments: calls.map((c) => c.args.body) };
}

test("only a 404 is reported to the submitter as a missing repo", async () => {
  const missing = await fetchMetadata(() => { throw Object.assign(new Error("Not Found"), { status: 404 }); });
  assert.match(missing.failed, /Repo not found/);
  assert.match(missing.comments[0], /404 for https:\/\/github\.com\/o\/r/);
  const limited = await fetchMetadata(() => { throw Object.assign(new Error("API rate limit exceeded"), { status: 403 }); });
  assert.match(limited.failed, /Could not read o\/r: API rate limit exceeded/);
  assert.deepEqual(limited.comments, []);
});

test("repo descriptions are inert in Markdown", async () => {
  const { outputs } = await fetchMetadata(() => ({
    owner: { login: "o" }, name: "r", description: "Tool | `x`\nFixes #1503 @someone",
  }));
  assert.equal(outputs.description_md, "`Tool x Fixes #1503 @someone`");
});

async function validate(env) {
  const core = coreRecorder();
  await workflowScript(FILE, "Run validation checks")({
    core,
    require: () => ({ readFileSync: () => JSON.stringify([{ owner: "Known", repo: "Repo" }]) }),
    process: { env: {
      REPO_OWNER: "o", REPO_NAME: "r", REPO_STARS: "5", REPO_CREATED: "2026-01-01T00:00:00Z", REPO_IS_FORK: "false",
      REPO_DESC: "A Hermes tool", REPO_DESC_MD: "`A Hermes tool`", ...env,
    } },
  });
  return core.outputs;
}

test("a listed repo is recognised in any letter case and gets no promise of review", async () => {
  const listed = await validate({ REPO_OWNER: "known", REPO_NAME: "repo" });
  assert.equal(listed.already_in_atlas, "true");
  assert.equal(listed.passed, "false");
  assert.match(listed.report, /already in the ecosystem map/);
  assert.doesNotMatch(listed.report, /maintainer will review/);
});

test("a repo without a description is not listed", async () => {
  const result = await validate({ REPO_DESC: "", REPO_DESC_MD: "None" });
  assert.equal(result.passed, "false");
  assert.equal(result.already_in_atlas, "false");
  assert.match(result.report, /Add a description to the repo/);
});

test("the relevance check does not find nous inside other words", async () => {
  assert.equal((await validate({})).has_warnings, "false");
  assert.equal((await validate({ REPO_DESC: "Made for NousResearch agents" })).has_warnings, "false");
  assert.equal((await validate({ REPO_DESC: "An asynchronous task runner" })).has_warnings, "true");
});

async function createPr({ warnings, openPulls = [], env = {} }) {
  const { calls, record } = recorder();
  const github = {
    graphql: async () => ({ repository: { pullRequest: {
      mergeStateStatus: "CLEAN", mergeable: "MERGEABLE", isDraft: false,
      commits: { nodes: [{ commit: { statusCheckRollup: null } }] },
    } } }),
    rest: {
      repos: {
        getContent: async () => ({ data: { sha: "f", content: encoded([]) } }),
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
      REPO_OWNER: "o", REPO_NAME: "r", REPO_STARS: "0", REPO_DESC: "A tool", REPO_DESC_MD: "`A tool`",
      REPO_HTML_URL: `https://github.com/${env.REPO_OWNER || "o"}/${env.REPO_NAME || "r"}`,
      REPO_CATEGORY: "Developer Tools", INFERRED_CATEGORY: "Developer Tools", SOURCE_ISSUE_NUMBER: "5",
      HAS_WARNINGS: warnings, GITHUB_WORKSPACE: ROOT, MERGE_TOKEN: "t", ...env,
    } },
  });
  assert.equal(core.failed, undefined);
  const argsOf = (name) => calls.find((c) => c.name === name)?.args;
  return { names: calls.map((c) => c.name), argsOf };
}

test("a submission with warnings becomes a draft PR and is never merged", async () => {
  const { names, argsOf } = await createPr({ warnings: "true" });
  assert.equal(argsOf("createPull").draft, true);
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
  const { names, argsOf } = await createPr({ warnings: "false" });
  assert.equal(argsOf("createPull").draft, false);
  assert.ok(names.includes("merge"));
  assert.ok(names.includes("dispatch"));
});

test("a long description is cut at a word", async () => {
  const stored = async (REPO_DESC) => {
    const { argsOf } = await createPr({ warnings: "true", env: { REPO_DESC } });
    return JSON.parse(Buffer.from(argsOf("write").content, "base64").toString("utf-8"))[0].description;
  };
  assert.equal(await stored("a tool"), "a tool");
  const cut = await stored("Hermes ".repeat(40).trim());
  assert.ok(cut.length <= 200);
  assert.match(cut, /Hermes…$/);
  assert.equal((await stored("文".repeat(250))).length, 200);
});

test("repos whose names differ only in punctuation get their own branches", async () => {
  const branch = async (REPO_OWNER, REPO_NAME) =>
    (await createPr({ warnings: "true", env: { REPO_OWNER, REPO_NAME } })).argsOf("createPull").head;
  const [first, second] = [await branch("a-b", "c"), await branch("a", "b-c")];
  assert.notEqual(first, second);
  assert.match(first, /^add-repo-a-b-c-[0-9a-f]{8}$/);
  assert.equal(await branch("A-B", "C"), first);
});
