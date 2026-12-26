import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

import {
  extractRepos,
  findBranchAdditions,
  findSubmissionCandidate,
  mergeSubmissionCandidate,
  submittedRepos,
} from "../lib/repo-submission.js";
import { recoverRepoSubmissions } from "../scripts/recover-repo-submissions.js";

const encoded = (value) => Buffer.from(JSON.stringify(value)).toString("base64");
const REPOSITORY = "ksimback/hermes-ecosystem";
const labels = (...names) => names.map((name) => ({ name }));

const repo = (owner, name, category = "Developer Tools") => ({
  owner,
  repo: name,
  name,
  description: `${name} for Hermes Agent`,
  stars: 10,
  url: `https://github.com/${owner}/${name}`,
  official: false,
  category,
});

test("findSubmissionCandidate returns the submitted repo, or null once it is on main", () => {
  const existing = repo("example", "existing");
  const candidate = repo("Example", "Candidate");
  assert.deepEqual(findSubmissionCandidate([existing], [existing, candidate], "example/candidate"), candidate);
  assert.equal(findSubmissionCandidate([existing, candidate], [existing, candidate], "example/candidate"), null);
  assert.throws(
    () => findSubmissionCandidate([existing], [existing, candidate], "example/other"),
    /example\/other was not present in the PR branch; branch-only entries: example\/candidate/,
  );
});

test("findBranchAdditions diffs against the fork point, not current main", () => {
  const kept = repo("example", "kept");
  const removedOnMain = repo("example", "removed-on-main");
  const added = repo("Example", "Added");
  // The branch forked when removed-on-main still existed; it must not come
  // back as an addition just because main has since dropped it.
  const base = [kept, removedOnMain];
  const branch = [kept, removedOnMain, added];
  assert.deepEqual(findBranchAdditions(base, branch), [added]);
  // Keys compare case-insensitively, matching repoKey everywhere else.
  assert.deepEqual(findBranchAdditions([repo("example", "added")], [added]), []);
});

test("findSubmissionCandidate selects the PR-owned repo when a stale branch has extra history", () => {
  const main = [repo("example", "existing")];
  const removedFromMain = repo("example", "removed-later");
  const candidate = repo("example", "candidate");

  assert.deepEqual(
    findSubmissionCandidate(
      main,
      [main[0], removedFromMain, candidate],
      "example/candidate",
    ),
    candidate,
  );
});

test("extractRepos normalises links and skips GitHub's own pages", () => {
  const keys = (text) => extractRepos(text).map((item) => item.key);
  assert.deepEqual(extractRepos("Clone https://github.com/Real/Repo.git."), [
    { owner: "Real", repo: "Repo", key: "real/repo", url: "https://github.com/Real/Repo" },
  ]);
  assert.deepEqual(keys("https://github.com/foo/bar, https://github.com/Foo/Bar. https://github.com/foo/bar/issues"), ["foo/bar"]);
  assert.deepEqual(keys("https://github.com/foo/bar.js https://github.com/foo/bar-js"), ["foo/bar.js", "foo/bar-js"]);
  assert.deepEqual(keys("https://github.com/user-attachments/assets/123 https://github.com/orgs/x/repositories"), []);
  assert.deepEqual(keys(null), []);
});

test("submittedRepos recognizes repo suggestions without sweeping unrelated issues", () => {
  const count = (title, body, extra = {}) => submittedRepos({ title, body, labels: [], user: { type: "User" }, ...extra }).length;
  const url = "https://github.com/obra/superpowers";
  const two = `${url}\nhttps://github.com/example/two`;

  assert.equal(count("Add obra/superpowers", url), 1);
  assert.equal(count("Suggest a Hermes plugin", url), 1);
  assert.equal(count("[Suggest a Repo] agentcairn", url), 1);
  assert.equal(count("Three Hermes plugins", two), 2);
  assert.equal(count("Content newsletter", url), 0);
  assert.equal(count("Add content newsletter", "No repository URL"), 0);
  assert.equal(count("Add content newsletter", null), 0);
  assert.equal(count("Anything", url, { labels: labels("repo-suggestion") }), 1);

  assert.equal(count("[Bug] Two broken pages", two), 0);
  assert.equal(count("[Workflow] GitHub stars refresh failed", two, { labels: labels("workflow-issue") }), 0);
  assert.equal(count("Two project pages are broken", two, { labels: labels("bug") }), 0);
  assert.equal(count("Catalog health: dead, renamed, or drifted repos", two, { user: { type: "Bot" } }), 0);
  assert.equal(count("[Repo] a/b (split from #5)", url, { user: { type: "Bot" } }), 1);
});

test("submittedRepos reads the issue form's URL field, not links in its other answers", () => {
  const form = (value) => submittedRepos({
    title: "[Repo] ",
    labels: labels("repo-suggestion"),
    body: `### GitHub Repository URL\r\n\r\n${value}\r\n\r\n### Why should this be included?\r\n\r\nLike https://github.com/other/tool`,
  }).map((item) => item.key);
  assert.deepEqual(form("https://github.com/real/repo"), ["real/repo"]);
  assert.deepEqual(form("_No response_"), ["other/tool"]);
});

test("mergeSubmissionCandidate preserves current main and validates the candidate", () => {
  const main = [repo("example", "first"), repo("example", "second")];
  const next = mergeSubmissionCandidate(main, repo("example", "third"));
  assert.deepEqual(next.map((item) => item.repo), ["first", "second", "third"]);
  const repaired = mergeSubmissionCandidate(
    main,
    repo("example", "repaired", "Memory & Context on plugin performance"),
  );
  assert.equal(repaired.at(-1).category, "Memory & Context");
  assert.throws(
    () => mergeSubmissionCandidate(main, repo("example", "bad", "Not a category")),
    /category must be one of/,
  );
});

test("recoverRepoSubmissions refreshes a stale PR onto main before merging", async () => {
  const mainRepos = [repo("example", "first"), repo("example", "newer-main")];
  const candidate = repo("example", "candidate");
  const branchRepos = [repo("example", "first"), candidate];
  const pull = {
    number: 516,
    created_at: "2026-07-12T00:00:00Z",
    body: "Adds [example/candidate](https://github.com/example/candidate) to the ecosystem map.",
    head: {
      ref: "add-repo-example-candidate",
      repo: { full_name: REPOSITORY },
    },
  };
  const calls = [];
  const client = {
    async request(method, apiPath, body) {
      calls.push({ method, apiPath, body });
      if (apiPath.includes("/pulls?state=open")) return [pull];
      if (apiPath.includes("/issues?state=open")) return [];
      if (apiPath.endsWith("/pulls/516/files?per_page=100")) return [{ filename: "data/repos.json" }];
      if (apiPath.endsWith("/git/ref/heads/main")) return { object: { sha: "main-sha" } };
      if (apiPath.endsWith("/git/commits/main-sha")) return { tree: { sha: "main-tree" } };
      if (apiPath.endsWith("contents/data/repos.json?ref=main-sha")) return { content: encoded(mainRepos), sha: "main-file" };
      if (apiPath.endsWith("contents/data/repos.json?ref=add-repo-example-candidate")) {
        return { content: encoded(branchRepos), sha: "branch-file" };
      }
      if (method === "POST" && apiPath.endsWith("/git/blobs")) return { sha: "catalog-blob" };
      if (method === "POST" && apiPath.endsWith("/git/trees")) return { sha: "refreshed-tree" };
      if (method === "POST" && apiPath.endsWith("/git/commits")) return { sha: "refreshed-sha" };
      if (method === "PATCH" && apiPath.endsWith("/git/refs/heads/add-repo-example-candidate")) return {};
      if (method === "GET" && apiPath.endsWith("/pulls/516")) {
        return { ...pull, mergeable: true, mergeable_state: "unstable", head: { ...pull.head, sha: "refreshed-sha" } };
      }
      if (method === "GET" && apiPath === "/repos/example/candidate") return { full_name: "example/candidate" };
      if (method === "PUT" && apiPath.endsWith("/pulls/516/merge")) return { merged: true };
      if (apiPath.endsWith("/actions/workflows/build-pages.yml/dispatches")) return null;
      throw new Error(`Unexpected request: ${method} ${apiPath}`);
    },
  };

  const result = await recoverRepoSubmissions({ client, repository: REPOSITORY });
  assert.equal(result.mergedCount, 1);
  const update = calls.find((call) => call.method === "POST" && call.apiPath.endsWith("/git/blobs"));
  const refreshed = JSON.parse(update.body.content);
  assert.deepEqual(refreshed.map((item) => item.repo), ["first", "newer-main", "candidate"]);
  const commit = calls.find((call) => call.method === "POST" && call.apiPath.endsWith("/git/commits"));
  assert.deepEqual(commit.body.parents, ["main-sha"]);
  const refUpdate = calls.find((call) => call.method === "PATCH" && call.apiPath.includes("/git/refs/heads/"));
  assert.deepEqual(refUpdate.body, { sha: "refreshed-sha", force: true });
  assert.ok(calls.some((call) => call.apiPath.endsWith("/pulls/516/merge")));
  assert.ok(calls.some((call) => call.apiPath.endsWith("/actions/workflows/build-pages.yml/dispatches")));
});

test("recoverRepoSubmissions leaves a draft submission for the maintainer", async () => {
  const candidate = repo("example", "candidate");
  const pull = {
    number: 900,
    draft: true,
    created_at: "2026-07-12T00:00:00Z",
    body: "Adds [example/candidate](https://github.com/example/candidate) to the ecosystem map.",
    head: { ref: "add-repo-example-candidate", repo: { full_name: REPOSITORY } },
  };
  const writes = [];
  const client = {
    async request(method, apiPath) {
      if (method !== "GET") writes.push(`${method} ${apiPath}`);
      if (apiPath.includes("/pulls?state=open")) return [pull];
      if (apiPath.includes("/issues?state=open")) return [];
      if (apiPath.endsWith("/pulls/900/files?per_page=100")) return [{ filename: "data/repos.json" }];
      if (apiPath.endsWith("/git/ref/heads/main")) return { object: { sha: "main-sha" } };
      if (apiPath.endsWith("/git/commits/main-sha")) return { tree: { sha: "main-tree" } };
      if (apiPath.endsWith("ref=main-sha")) return { content: encoded([repo("example", "first")]) };
      if (apiPath.endsWith("ref=add-repo-example-candidate")) return { content: encoded([candidate]) };
      if (apiPath === "/repos/example/candidate") return { full_name: "example/candidate" };
      throw new Error(`Unexpected request: ${method} ${apiPath}`);
    },
  };

  const result = await recoverRepoSubmissions({ client, repository: REPOSITORY });
  assert.equal(result.mergedCount, 0);
  assert.deepEqual(writes, []);
});

for (const status of [404, 503]) {
  test(`recoverRepoSubmissions never merges a submission whose repo returns ${status}`, async () => {
    const pull = {
      number: 1533,
      created_at: "2026-11-29T00:00:00Z",
      body: "Adds [example/gone](https://github.com/example/gone) to the ecosystem map.",
      head: { ref: "add-repo-example-gone", repo: { full_name: REPOSITORY } },
    };
    const calls = [];
      const mainRepos = [repo("example", "first")];
    const client = {
      async request(method, apiPath, body) {
        calls.push({ method, apiPath, body });
        if (apiPath.includes("/pulls?state=open")) return [pull];
        if (method === "GET" && apiPath.includes("/issues?state=open")) return [];
        if (apiPath.endsWith("/pulls/1533/files?per_page=100")) return [{ filename: "data/repos.json" }];
        if (apiPath.endsWith("/git/ref/heads/main")) return { object: { sha: "main-sha" } };
        if (apiPath.endsWith("/git/commits/main-sha")) return { tree: { sha: "main-tree" } };
        if (apiPath.endsWith("repos.json?ref=main-sha")) return { content: encoded(mainRepos) };
        if (apiPath.endsWith("repos.json?ref=add-repo-example-gone")) {
          return { content: encoded([...mainRepos, repo("example", "gone")]) };
        }
        if (apiPath === "/repos/example/gone") throw Object.assign(new Error(`HTTP ${status}`), { status });
        if (method === "POST" && apiPath.endsWith("/issues/1533/comments")) return {};
        if (method === "PATCH" && apiPath.endsWith("/pulls/1533")) return {};
        if (method === "POST" && apiPath.endsWith("/issues")) return { number: 1, title: body.title };
        throw new Error(`Unexpected request: ${method} ${apiPath}`);
      },
    };

    const run = recoverRepoSubmissions({ client, repository: REPOSITORY });
    if (status === 404) assert.equal((await run).mergedCount, 0);
    else await assert.rejects(run, /#1533: HTTP 503/);
    const closed = calls.some((call) => call.method === "PATCH" && call.body?.state === "closed");
    assert.equal(closed, status === 404, "only a 404 closes the PR");
    assert.ok(!calls.some((call) => call.method === "PUT" || call.apiPath.endsWith("/git/blobs")));
  });
}

// A repository with the given open issues and no stuck PRs unless `pulls` says so.
function fakeClient({ issues = [], pulls = [], comments = {}, catalog = [], repoStatus = {} }) {
  const writes = [];
  const page = (items, apiPath) => {
    const number = Number(new URL(apiPath, "https://x").searchParams.get("page"));
    return items.slice((number - 1) * 100, number * 100);
  };
  return {
    writes,
    closed: () => writes.filter((w) => w.method === "PATCH" && w.apiPath.includes("/issues/")).map((w) => [Number(w.apiPath.match(/\d+$/)[0]), w.body.state_reason]),
    dispatched: () => writes.filter((w) => w.apiPath.endsWith("/dispatches")).map((w) => [w.apiPath.match(/workflows\/(.+)\.yml/)[1], w.body.inputs?.issue_number]),
    async request(method, apiPath, body) {
      if (method !== "GET") {
        writes.push({ method, apiPath, body });
        return method === "PUT" ? { merged: true } : { sha: "s", number: 1 };
      }
      if (apiPath.includes("/pulls?state=open")) return page(pulls, apiPath);
      if (apiPath.includes("/issues?state=open")) return page(issues, apiPath);
      const thread = apiPath.match(/\/issues\/(\d+)\/comments/);
      if (thread) return comments[thread[1]] || [];
      if (apiPath.includes("/files?")) return [{ filename: "data/repos.json" }];
      if (apiPath.includes("/contents/")) return { content: encoded(apiPath.includes("ref=add-repo-") ? [repo("example", "candidate")] : catalog) };
      if (apiPath.includes("/git/ref/")) return { object: { sha: "main-sha" } };
      if (apiPath.includes("/git/commits/")) return { tree: { sha: "t" } };
      if (/\/pulls\/\d+$/.test(apiPath)) return { mergeable: true, head: { sha: "s" } };
      const status = repoStatus[apiPath.replace("/repos/", "")];
      if (status) throw Object.assign(new Error(`HTTP ${status}`), { status });
      return {};
    },
  };
}
const issue = (number, title, body, extra = {}) => ({ number, title, body, labels: [], user: { type: "User" }, ...extra });
const suggestion = (number, body) => issue(number, "[Repo] ", body, { labels: labels("repo-suggestion") });
const stuckPull = (number) => ({
  number,
  created_at: "2026-07-12T00:00:00Z",
  body: "Adds [example/candidate](https://github.com/example/candidate) to the ecosystem map.",
  head: { ref: "add-repo-example-candidate", repo: { full_name: REPOSITORY } },
});

test("recoverRepoSubmissions closes cataloged and deleted suggestion issues", async () => {
  const client = fakeClient({
    catalog: [repo("example", "cataloged")],
    repoStatus: { "example/deleted": 404 },
    issues: [
      suggestion(100, "Repo: https://github.com/example/cataloged.git"),
      suggestion(101, "Repo: https://github.com/example/deleted"),
    ],
  });
  await recoverRepoSubmissions({ client, repository: REPOSITORY });
  assert.deepEqual(client.closed(), [[100, "completed"], [101, "not_planned"]]);
  assert.deepEqual(client.dispatched(), [], "closed issues are not validated");
});

test("recoverRepoSubmissions keeps a multi-repo suggestion whose first repo is cataloged", async () => {
  const client = fakeClient({
    catalog: [repo("example", "cataloged")],
    issues: [suggestion(100, "https://github.com/example/cataloged https://github.com/example/new")],
  });
  await recoverRepoSubmissions({ client, repository: REPOSITORY });
  assert.deepEqual(client.closed(), []);
  assert.deepEqual(client.dispatched(), [["validate-repo-suggestion", "100"]]);
});

test("recoverRepoSubmissions validates every submission the validator never answered, in one run", async () => {
  const url = "https://github.com/example/one";
  const client = fakeClient({
    issues: [
      issue(326, "Add zero-sq/space0-mcp", url),
      issue(293, "Add obra/superpowers", url),
      issue(435, "Three Hermes plugins", `${url}\nhttps://github.com/example/two`),
      suggestion(500, "https://github.com/example/cancelled"),
      suggestion(501, "https://github.com/example/answered"),
      suggestion(502, "https://github.com/example/human-comment"),
      suggestion(503, "no link"),
      issue(600, "[Workflow] GitHub stars refresh failed", `${url} https://github.com/example/two`, { labels: labels("workflow-issue") }),
      issue(601, "Add a repo", url, { pull_request: {} }),
    ],
    comments: {
      501: [{ user: { login: "github-actions[bot]" } }],
      502: [{ user: { login: "ksimback" } }],
    },
  });
  const result = await recoverRepoSubmissions({ client, repository: REPOSITORY });
  assert.deepEqual(result.dispatchedIssues, [293, 326, 435, 500, 502]);
  assert.deepEqual(client.dispatched(), [["validate-repo-suggestion", "293,326,435,500,502"]]);
});

test("a suggestion that cannot be read does not hold up the rebuild or the other suggestions", async () => {
  const client = fakeClient({
    pulls: [stuckPull(5)],
    repoStatus: { "example/blocked": 451, "example/deleted": 404 },
    issues: [
      suggestion(100, "https://github.com/example/blocked"),
      suggestion(101, "https://github.com/example/deleted"),
    ],
  });
  await assert.rejects(recoverRepoSubmissions({ client, repository: REPOSITORY }), /issue #100: HTTP 451/);
  assert.deepEqual(client.closed().filter(([number]) => number === 101), [[101, "not_planned"]]);
  assert.deepEqual(client.dispatched(), [["build-pages", undefined], ["validate-repo-suggestion", "100"]]);
});

test("recoverRepoSubmissions reads past the first page of PRs and issues", async () => {
  const pulls = Array.from({ length: 130 }, (_, i) => ({ ...stuckPull(1000 - i), draft: true }));
  const tracker = (number, pull) => issue(number, `[Workflow] Validator PR #${pull} needs manual review`, "", { labels: labels("workflow-issue") });
  const filler = Array.from({ length: 100 }, (_, i) => issue(2000 + i, "Question", ""));
  const client = fakeClient({ pulls, issues: [...filler, tracker(1, 875), tracker(2, 12)] });
  await recoverRepoSubmissions({ client, repository: REPOSITORY });
  assert.deepEqual(client.closed(), [[2, "completed"]], "PR #875 is open, on the second page");
});

test("validator workflow does not wait for impossible bot-triggered CheckRuns", () => {
  const workflow = fs.readFileSync(".github/workflows/validate-repo-suggestion.yml", "utf-8");
  assert.match(workflow, /CANONICAL_CATEGORIES, validateRepos \} = await import/);
  assert.match(workflow, /\['CLEAN', 'HAS_HOOKS', 'UNSTABLE', 'BLOCKED'\]/);
  assert.match(workflow, /createWorkflowDispatch/);
  assert.match(workflow, /recover-open-prs:/);
  assert.match(workflow, /canonical_owner/);
  assert.match(workflow, /steps\.metadata\.outputs\.canonical_owner/);
});
