import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildRepoQuery,
  buildRepoQueryBatches,
  findDeadRepos,
  findUnresolvedRepos,
  findRenamedRepos,
  findInactiveRepos,
  findEcosystemDrift,
  classifyDrift,
  renderIssueBody,
} from "../lib/catalog-health.js";

const REPOS = [
  { owner: "alive", repo: "one", url: "https://github.com/alive/one" },
  { owner: "oldowner", repo: "two", url: "https://github.com/oldowner/two" },
  { owner: "gone", repo: "three", url: "https://github.com/gone/three" },
];

test("buildRepoQuery aliases by original index so skipped entries do not shift lookups", () => {
  const entries = [
    { owner: "ok", repo: "one" },
    { owner: 'bad"inject', repo: "two" },
    { owner: "ok", repo: "three" },
  ];
  const { query, skipped } = buildRepoQuery(entries);
  assert.equal(skipped.length, 1);
  assert.equal(skipped[0].index, 1);
  assert.match(query, /repo0: repository\(owner: "ok", name: "one"\)/);
  assert.match(query, /repo2: repository\(owner: "ok", name: "three"\)/);
  // The unsafe entry must not appear at all — no injection into the document.
  assert.doesNotMatch(query, /repo1:/);
  assert.doesNotMatch(query, /inject/);
});

test("buildRepoQuery honors the alias prefix so catalog and drift queries stay distinct", () => {
  const { query } = buildRepoQuery([{ owner: "a", repo: "b" }], "eco");
  assert.match(query, /^eco0: repository/);
});

test("findDeadRepos maps NOT_FOUND error paths back to catalog entries", () => {
  const errors = [{ type: "NOT_FOUND", path: ["repo2"] }];
  const dead = findDeadRepos(REPOS, errors);
  assert.deepEqual(dead, [
    { owner: "gone", repo: "three", url: "https://github.com/gone/three" },
  ]);
});

test("findDeadRepos ignores non-NOT_FOUND errors and unknown aliases", () => {
  const errors = [
    { type: "RATE_LIMITED", path: ["repo0"] },
    { type: "NOT_FOUND", path: ["totals"] },
    { type: "NOT_FOUND", path: ["repo99"] },
  ];
  assert.deepEqual(findDeadRepos(REPOS, errors), []);
});

// The core blind spot: GitHub resolves a renamed repo queried by its old name
// and returns the CURRENT nameWithOwner, so the entry looks perfectly healthy.
test("findRenamedRepos detects an entry that resolves to a different name", () => {
  const data = {
    repo0: { nameWithOwner: "alive/one" },
    repo1: { nameWithOwner: "newowner/two" },
  };
  assert.deepEqual(findRenamedRepos(REPOS, data), [
    { from: "oldowner/two", to: "newowner/two" },
  ]);
});

test("findRenamedRepos treats a case-only difference as unchanged", () => {
  const data = { repo0: { nameWithOwner: "Alive/One" } };
  assert.deepEqual(findRenamedRepos([REPOS[0]], data), []);
});

test("findRenamedRepos skips entries with no resolved node", () => {
  assert.deepEqual(findRenamedRepos(REPOS, { repo2: null }), []);
});

test("findEcosystemDrift finds linked rows absent from the catalog, excluding upstream", () => {
  const eco = `
| [alive/one](https://github.com/alive/one) | x | — | Beta |
| [oldowner/two](https://github.com/oldowner/two) | x | — | Beta |
| [stale/row](https://github.com/stale/row) | x | — | Beta |
| [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) | x | — | Production |
`;
  const drift = findEcosystemDrift(eco, REPOS);
  assert.deepEqual(drift, ["stale/row"]);
});

test("findEcosystemDrift normalizes case and strips .git suffixes", () => {
  const eco = "https://github.com/ALIVE/ONE.git and https://github.com/other/thing";
  assert.deepEqual(findEcosystemDrift(eco, REPOS), ["other/thing"]);
});

test("findEcosystemDrift reports hermes-agent-* siblings but not upstream itself", () => {
  const eco =
    "https://github.com/NousResearch/hermes-agent-self-evolution, see https://github.com/NousResearch/hermes-agent.";
  assert.deepEqual(findEcosystemDrift(eco, REPOS), ["nousresearch/hermes-agent-self-evolution"]);
});

// Regression guard for the 2026-07-29 incident: the sweep reported two renamed
// repos as "stale rows" and advised deleting them. Both were live and already
// catalogued under new owners; deleting would have dropped them from
// llms-full.txt and the RAG corpus.
test("classifyDrift separates a renamed row from a genuinely dead one", () => {
  const driftNames = ["oldowner/lint", "deleted/repo", "unknown/thing"];
  const repos = [{ owner: "newowner", repo: "lint" }];
  const result = classifyDrift(
    driftNames,
    {
      data: {
        eco0: { nameWithOwner: "newowner/lint" },
        eco2: { nameWithOwner: "unknown/thing" },
      },
      errors: [{ type: "NOT_FOUND", path: ["eco1"] }],
    },
    repos
  );
  assert.deepEqual(result.renamed, [{ name: "oldowner/lint", current: "newowner/lint" }]);
  assert.deepEqual(result.dead, ["deleted/repo"]);
  assert.deepEqual(result.missing, [{ name: "unknown/thing", current: "unknown/thing" }]);
});

test("classifyDrift reports an unresolved row instead of silently dropping it", () => {
  const result = classifyDrift(["weird/row"], { data: {}, errors: [] }, []);
  assert.deepEqual(result.missing, [{ name: "weird/row", current: null }]);
  assert.equal(result.dead.length, 0);
  assert.equal(result.renamed.length, 0);
});

test("renderIssueBody returns empty string when the catalog is healthy", () => {
  assert.equal(renderIssueBody({ dead: [], renamed: [], drift: null }), "");
  assert.equal(renderIssueBody(), "");
});

test("renderIssueBody tells the reader to rewrite renamed rows, never delete them", () => {
  const body = renderIssueBody({
    dead: [],
    renamed: [],
    drift: {
      renamed: [{ name: "old/x", current: "new/x" }],
      dead: [],
      missing: [],
    },
  });
  assert.match(body, /do not blanket-delete/i);
  assert.match(body, /Renamed — rewrite the row \(do NOT delete\)/);
  assert.match(body, /`old\/x` → `new\/x`/);
});

test("renderIssueBody lists dead entries", () => {
  const body = renderIssueBody({
    dead: [{ owner: "gone", repo: "x", url: "https://github.com/gone/x" }],
  });
  assert.match(body, /`gone\/x`/);
});

test("renderIssueBody lists renamed catalog entries", () => {
  const body = renderIssueBody({ renamed: [{ from: "a/b", to: "c/b" }] });
  assert.match(body, /`a\/b` → `c\/b`/);
});

// Regression (2026-11): one query for all 321 entries hit GitHub's resource
// limit. Entries past ~230 came back as RESOURCE_LIMITS_EXCEEDED, were logged,
// and the sweep reported "0 dead, 0 renamed" while two renames sat undetected.
test("buildRepoQueryBatches splits the catalog but keeps original-index aliases", () => {
  const entries = Array.from({ length: 5 }, (_, i) => ({ owner: "o", repo: `r${i}` }));
  entries[1] = { owner: 'bad"owner', repo: "x" };
  const { queries, skipped } = buildRepoQueryBatches(entries, "repo", 2);
  assert.equal(queries.length, 2);
  assert.match(queries[0], /^repo0: .*\nrepo2: /);
  assert.match(queries[1], /^repo3: .*\nrepo4: /);
  assert.deepEqual(skipped.map((s) => s.index), [1]);
  assert.equal(buildRepoQuery(entries, "repo").query, queries.join("\n"));
});

test("findUnresolvedRepos reports entries with neither a node nor NOT_FOUND", () => {
  const data = { repo0: { nameWithOwner: "alive/one" } };
  const errors = [
    { type: "RESOURCE_LIMITS_EXCEEDED", path: ["repo1", "nameWithOwner"] },
    { type: "NOT_FOUND", path: ["repo2"] },
  ];
  assert.deepEqual(findUnresolvedRepos(REPOS, data, errors, "repo"), ["oldowner/two"]);
  assert.deepEqual(findUnresolvedRepos(REPOS, { ...data, repo1: { nameWithOwner: "new/two" } }, errors, "repo"), []);
});

test("renderIssueBody is never empty when the sweep was incomplete", () => {
  const body = renderIssueBody({ unresolved: ["oldowner/two"] });
  assert.match(body, /Sweep incomplete: 1 entry could not be checked/);
  assert.match(body, /unverified, not healthy/);
  assert.match(body, /`oldowner\/two`/);
});

// Runs the real script with `fetch` replaced: the catalog resolves, and the
// drift query (aliases eco0...) behaves as `ecoResponse` says.
function runSweep(ecoResponse) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "catalog-health-"));
  fs.mkdirSync(path.join(dir, "data"));
  fs.writeFileSync(path.join(dir, "data", "repos.json"), JSON.stringify([REPOS[0]]));
  fs.writeFileSync(path.join(dir, "ECOSYSTEM.md"), "https://github.com/stale/row\n");
  fs.writeFileSync(path.join(dir, "stub.mjs"), `globalThis.fetch = async (url, { body }) => {
    if (body.includes("eco0")) { ${ecoResponse} }
    return Response.json({ data: { repo0: { nameWithOwner: "alive/one" } } });
  };`);
  const { status } = spawnSync(
    process.execPath,
    ["--import", "./stub.mjs", fileURLToPath(new URL("../scripts/check-dead-repos.js", import.meta.url))],
    { cwd: dir, env: { ...process.env, GITHUB_TOKEN: "test" } },
  );
  return { status, body: fs.readFileSync(path.join(dir, "dead-repos.md"), "utf8") };
}

test("a failed drift query fails the sweep instead of reading as healthy", () => {
  for (const failure of ['throw new TypeError("fetch failed");', 'return new Response("", { status: 502 });']) {
    const { status, body } = runSweep(failure);
    assert.equal(status, 1);
    assert.match(body, /Sweep incomplete: 1 entry could not be checked/);
    assert.match(body, /`stale\/row`/);
  }
});

test("a dead ECOSYSTEM.md row is reported by a complete sweep", () => {
  const { status, body } = runSweep(
    'return Response.json({ data: { eco0: null }, errors: [{ type: "NOT_FOUND", path: ["eco0"] }] });',
  );
  assert.equal(status, 0);
  assert.match(body, /### Dead — delete the row\n\n- `stale\/row`/);
});

test("archived and disabled repos are found and listed in the issue", () => {
  const data = {
    repo0: { nameWithOwner: "alive/one", isArchived: false, isDisabled: false },
    repo1: { nameWithOwner: "oldowner/two", isArchived: true, isDisabled: false },
    repo2: { nameWithOwner: "gone/three", isArchived: false, isDisabled: true },
  };
  const inactive = findInactiveRepos(REPOS, data);
  assert.deepEqual(inactive, [REPOS[1], REPOS[2]]);
  const kept = { ...REPOS[1], description: "A tool. Repository archived upstream." };
  assert.deepEqual(findInactiveRepos([REPOS[0], kept, REPOS[2]], data), [REPOS[2]]);
  const body = renderIssueBody({ inactive });
  assert.match(body, /Archived or disabled entries \(2\)/);
  assert.match(body, /`oldowner\/two`/);
  assert.equal(renderIssueBody({}), "");
});
