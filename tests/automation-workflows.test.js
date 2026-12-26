import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import YAML from "yaml";

import { coreRecorder, workflowScript, workflowShell } from "./helpers.js";

const workflowFiles = [
  ".github/workflows/build-pages.yml",
  ".github/workflows/rebuild-chunks.yml",
  ".github/workflows/refresh-docs.yml",
  ".github/workflows/audit-summaries.yml",
  ".github/workflows/rotate-featured.yml",
];

test("main-writing workflows have independent concurrency queues", () => {
  const groups = workflowFiles.map((file) => {
    const workflow = fs.readFileSync(file, "utf-8");
    const group = workflow.match(/concurrency:\s*\n\s*group:\s*([^\n]+)/)?.[1]?.trim();
    assert.ok(group, `${file} has a concurrency group`);
    return group;
  });

  assert.equal(new Set(groups).size, groups.length, "every main-writing workflow has its own queue");
});

test("knowledge rebuild has a scheduled reconciliation path", () => {
  const workflow = fs.readFileSync(".github/workflows/rebuild-chunks.yml", "utf-8");
  assert.match(workflow, /^\s*schedule:\s*$/m);
  assert.match(workflow, /workflow_dispatch:/);
});

const pushPaths = (file) => YAML.parse(fs.readFileSync(`.github/workflows/${file}`, "utf-8")).on.push.paths;

test("knowledge rebuild triggers on the data files and drafts it embeds", () => {
  // If build-chunks.js reads a file the workflow does not watch, edits land on
  // the site but the chatbot keeps serving the old content.
  const paths = pushPaths("rebuild-chunks.yml");
  for (const file of ["data/use-cases.json", "data/user-stories.json", "data/repos.json", "drafts/**"]) {
    assert.ok(paths.includes(file), `${file} is missing from the push paths of rebuild-chunks.yml`);
  }
});

test("page build triggers on every hand-edited data file it reads", () => {
  // Written by the build itself or by another bot workflow.
  const generated = ["summaries.json", "list-summaries.json"];
  const script = fs.readFileSync("scripts/build-pages.js", "utf-8");
  const read = new Set([...script.matchAll(/["/]([a-z-]+\.json)"/g)].map((match) => match[1]));
  const paths = pushPaths("build-pages.yml");
  assert.ok(read.has("repos.json"));
  for (const file of read) {
    if (generated.includes(file) || !fs.existsSync(`data/${file}`)) continue;
    assert.ok(paths.includes(`data/${file}`), `build-pages.js reads data/${file}: add it to the push paths of build-pages.yml`);
  }
});

test("page build regenerates from latest main after a rejected push", () => {
  const workflow = fs.readFileSync(".github/workflows/build-pages.yml", "utf-8");
  assert.match(workflow, /git reset --hard origin\/main/);
  assert.match(
    workflow,
    /git clean -fd\s+node scripts\/generate-summaries\.js\s+node scripts\/build-pages\.js\s+node scripts\/stage-build-artifacts\.js/,
  );
  assert.doesNotMatch(workflow, /git pull --rebase origin main/);
});

test("bot-authored page builds dispatch smoke for the exact deployed commit", () => {
  const build = fs.readFileSync(".github/workflows/build-pages.yml", "utf-8");
  const smoke = fs.readFileSync(".github/workflows/post-deploy-smoke.yml", "utf-8");

  assert.match(build, /actions: write/);
  const ping = YAML.parse(build).jobs.build.steps.find((step) => step.name === "Ping IndexNow with new URLs");
  assert.equal(ping["continue-on-error"], true, "a search-engine error must not skip the smoke dispatch");
  assert.match(build, /-f target_sha="\$\(git rev-parse HEAD\)"/);
  assert.match(smoke, /target_sha:/);
  assert.match(smoke, /process\.env\.TARGET_SHA \|\| context\.sha/);
  assert.match(smoke, /github\.event_name == 'push' \|\| inputs\.target_sha != ''/);
});

test("docs mirror explicitly dispatches RAG ingestion after bot-authored pushes", () => {
  const workflow = fs.readFileSync(".github/workflows/refresh-docs.yml", "utf-8");
  assert.match(workflow, /actions: write/);
  assert.match(workflow, /gh workflow run rebuild-chunks\.yml --ref main/);
  assert.match(workflow, /if: steps\.diff\.outputs\.changed == 'true'/);
});

test("release monitor dispatches docs ingestion even when the release sync failed", () => {
  const monitor = fs.readFileSync(".github/workflows/release-monitor.yml", "utf-8");
  assert.match(
    monitor,
    /- name: Dispatch docs mirror refresh\s+if: \$\{\{ !cancelled\(\) \}\}[\s\S]*?gh workflow run refresh-docs\.yml --ref main/,
  );
});

test("smoke runs on a change to any page", () => {
  for (const file of ["smoke-test-pr.yml", "post-deploy-smoke.yml"]) {
    const { on } = YAML.parse(fs.readFileSync(`.github/workflows/${file}`, "utf-8"));
    assert.ok((on.push || on.pull_request).paths.includes("**/*.html"), file);
  }
});

test("PR smoke can report failures", () => {
  const smoke = fs.readFileSync(".github/workflows/smoke-test-pr.yml", "utf-8");
  assert.match(smoke, /pull-requests: write/);
});

test("PR smoke waits for the Vercel build before probing its deployment URL", () => {
  const workflow = fs.readFileSync(".github/workflows/smoke-test-pr.yml", "utf-8");
  assert.match(workflow, /getCombinedStatusForRef/);
  assert.match(workflow, /s\.context === 'Vercel'/);
  assert.match(workflow, /vercelStatus\?\.state !== 'success'/);
  assert.match(workflow, /listDeploymentStatuses/);
  assert.match(workflow, /Wait for exact preview artifact/);
  assert.match(workflow, /cmp --silent data\/repos\.json/);
  assert.match(workflow, /cmp --silent llms\.txt/);
  // The checkout must be the commit Vercel deployed, or main moving under an
  // open PR makes the exact-artifact comparison wait forever.
  assert.match(workflow, /uses: actions\/checkout@v5\s+with:\s+ref: \$\{\{ github\.event\.pull_request\.head\.sha \}\}/);
});

test("page build skips noise-only commits except on the daily schedule, failing open", () => {
  const build = fs.readFileSync(".github/workflows/build-pages.yml", "utf-8");
  assert.match(build, /EVENT_NAME: \$\{\{ github\.event_name \}\}/);
  // The classifier only runs for non-schedule events, and only its exit 0
  // (positively noise-only) can suppress the commit.
  assert.match(build, /elif \[ "\$EVENT_NAME" != "schedule" \] && node scripts\/classify-rebuild-diff\.js; then/);
});

test("a failed deploy of a bot rebuild commit raises the smoke alert", () => {
  const smoke = fs.readFileSync(".github/workflows/post-deploy-smoke.yml", "utf-8");
  assert.match(smoke, /if: failure\(\) && \(github\.event_name != 'workflow_dispatch' \|\| inputs\.target_sha != ''\)/);
  assert.match(smoke, /core\.exportVariable\('SMOKE_BLOCKER'/);
  assert.match(smoke, /process\.env\.SMOKE_BLOCKER/);
});

const context = { repo: { owner: "ksimback", repo: "hermes-ecosystem" }, serverUrl: "https://github.com", runId: 1 };

test("conflict alarm covers every open PR and comments once per head commit", async () => {
  const pr = (number, mergeable, comments = []) => ({
    number, mergeable, headRefOid: `sha${number}`, comments: { nodes: comments.map((body) => ({ body })) },
  });
  const pages = {
    first: { nodes: [pr(1, "CONFLICTING"), pr(2, "MERGEABLE")], pageInfo: { hasNextPage: true, endCursor: "next" } },
    next: {
      nodes: [pr(3, "CONFLICTING"), pr(4, "CONFLICTING", ["x <!-- pr-conflict-alarm:sha4 -->"])],
      pageInfo: { hasNextPage: false, endCursor: "end" },
    },
  };
  const commented = [];
  await workflowScript("pr-conflict-alarm.yml", "Comment on conflicted PRs")({
    context,
    core: coreRecorder(),
    setTimeout,
    github: {
      graphql: async (_query, { cursor }) => ({ repository: { pullRequests: pages[cursor || "first"] } }),
      rest: { issues: { createComment: async ({ issue_number }) => commented.push(issue_number) } },
    },
  });
  assert.deepEqual(commented, [1, 3]);

  const alarm = fs.readFileSync(".github/workflows/pr-conflict-alarm.yml", "utf-8");
  assert.match(alarm, /pull-requests: write/);
});

function git(cwd, ...args) {
  return execFileSync("git", args, { cwd, encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

// A bare "GitHub" repository, a checkout of it, and an environment in which the
// app-token URL resolves to the bare repository.
function gitFixture(t, files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-workflow-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const origin = path.join(root, "origin.git");
  const seed = path.join(root, "seed");
  git(root, "init", "-q", "--bare", "-b", "main", origin);
  git(root, "clone", "-q", origin, seed);
  const write = (dir, entries) => {
    for (const [file, content] of Object.entries(entries)) {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
      fs.writeFileSync(path.join(dir, file), content);
    }
  };
  const commit = (dir, entries) => {
    write(dir, entries);
    git(dir, "add", "-A");
    git(dir, "-c", "user.name=t", "-c", "user.email=t@example.invalid", "commit", "-qm", "change");
  };
  git(seed, "checkout", "-q", "-B", "main");
  commit(seed, files);
  git(seed, "push", "-q", "origin", "main");
  const work = path.join(root, "work");
  git(root, "clone", "-q", "--depth", "1", `file://${origin}`, work);
  git(work, "config", "user.name", "t");
  git(work, "config", "user.email", "t@example.invalid");
  const output = path.join(root, "output");
  fs.writeFileSync(output, "");
  const env = {
    ...process.env,
    GITHUB_OUTPUT: output,
    GITHUB_REPOSITORY: "o/r",
    PUSH_TOKEN: "tok",
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: `url.file://${origin}.insteadOf`,
    GIT_CONFIG_VALUE_0: "https://x-access-token:tok@github.com/o/r.git",
  };
  return {
    origin, seed, work, write, commit,
    outputs: () => Object.fromEntries(fs.readFileSync(output, "utf-8").trim().split("\n").map((line) => line.split("="))),
    bash: (...args) => spawnSync("bash", args, { cwd: work, env, encoding: "utf-8" }),
  };
}

test("push-main rebases onto a main that moved, and -X theirs keeps our side of a conflict", (t) => {
  for (const [flags, file, ok] of [[[], "other.txt", true], [[], "data.txt", false], [["-X", "theirs"], "data.txt", true]]) {
    const fixture = gitFixture(t, { "data.txt": "base\n" });
    fixture.commit(fixture.work, { "data.txt": "ours\n" });
    fixture.commit(fixture.seed, { [file]: "main moved\n" });
    git(fixture.seed, "push", "-q", "origin", "main");
    const result = fixture.bash(path.resolve("scripts/push-main.sh"), ...flags);
    assert.equal(result.status, ok ? 0 : 1, result.stderr);
    assert.equal(git(fixture.origin, "show", "main:data.txt"), ok ? "ours" : "main moved");
    assert.equal(git(fixture.origin, "rev-list", "--count", "main"), ok ? "3" : "2");
  }
});

test("docs refresh commits a mirror whose only change is a new page", (t) => {
  const fixture = gitFixture(t, { "research/docs/a.md": "a\n" });
  const check = workflowShell("refresh-docs.yml", "Check if mirror changed");
  assert.equal(fixture.bash("-ec", check).status, 0);
  assert.equal(fixture.outputs().changed, "false");
  fixture.write(fixture.work, { "research/docs/new/index.md": "new\n" });
  assert.equal(fixture.bash("-ec", check).status, 0);
  assert.deepEqual(fixture.outputs(), { changed: "true", count: "1" });
});

test("a failed summary audit still saves its verdicts, and only a flagged one starts a rebuild", () => {
  const { steps } = YAML.parse(fs.readFileSync(".github/workflows/audit-summaries.yml", "utf-8")).jobs.audit;
  const condition = (name) => steps.find((step) => step.name === name).if;
  assert.match(condition("Mint Atlas bot token"), /!cancelled\(\)/);
  assert.match(condition("Commit audit results"), /!cancelled\(\)/);
  assert.match(condition("Trigger build-pages to regenerate flagged summaries"), /!cancelled\(\) && steps\.audit\.outputs\.flagged == 'true'/);
});

test("a failed build commits only the finished summaries", (t) => {
  const fixture = gitFixture(t, { "data/summaries.json": "{}\n", "data/list-summaries.json": "{}\n", "index.html": "old\n", "scripts/push-main.sh": "" });
  fixture.write(fixture.work, { "data/summaries.json": '{"a/b":1}\n', "index.html": "half built\n" });
  const run = fixture.bash("-ec", workflowShell("build-pages.yml", "Commit partial summaries"));
  assert.equal(run.status, 0, run.stderr);
  const git = fixture.bash("-c", "git show --name-only --format= HEAD; git status --porcelain");
  assert.equal(String(git.stdout).trim(), "data/summaries.json");
});

test("a catalog sweep that crashed leaves the tracking issue open", (t) => {
  const fixture = gitFixture(t, { "a.txt": "a\n" });
  const log = path.join(fixture.work, "gh.log");
  const gh = `gh() { echo "$@" >> "${log}"; if [ "$2" = list ]; then echo 1551; fi; }\n`;
  const script = gh + workflowShell("audit-summaries.yml", "Open or update catalog-health tracking issue");
  assert.equal(fixture.bash("-ec", script).status, 1);
  assert.doesNotMatch(fs.readFileSync(log, "utf-8"), /issue (close|edit|create)/);
  fixture.write(fixture.work, { "dead-repos.md": "" });
  assert.equal(fixture.bash("-ec", script).status, 0);
  assert.match(fs.readFileSync(log, "utf-8"), /issue close 1551/);
});

test("a stars alert repeats a report only when it differs from the latest comment", async () => {
  const title = "[Workflow] GitHub stars refresh failed";
  const alert = async (comments) => {
    const posted = [];
    const issues = {
      listForRepo: async () => ({ data: [{ number: 9, title, body: "old" }] }),
      listComments: async () => ({ data: comments.slice(0, 100) }),
      createComment: async ({ body }) => posted.push(body),
    };
    await workflowScript("refresh-stars.yml", "Open one actionable failure alert")({
      context,
      core: coreRecorder(),
      require: () => ({ readFileSync: (file) => { if (file === "stars-probe.md") return "token expired"; throw new Error("missing"); } }),
      github: { rest: { issues }, paginate: async () => comments },
    });
    return posted;
  };
  const [report] = await alert([]);
  const old = Array.from({ length: 100 }, () => ({ body: "another failure" }));
  assert.equal((await alert([...old, { body: report }])).length, 0);
  assert.equal((await alert([...old, { body: "yet another failure" }])).length, 1);
});

async function discover(search, issues = []) {
  const created = [];
  const core = coreRecorder();
  await workflowScript("weekly-discovery.yml", "Search for new Hermes repos")({
    context,
    core,
    console: { log() {} },
    setTimeout: (resolve) => resolve(),
    require: () => ({ readFileSync: () => JSON.stringify([{ owner: "known", repo: "r0" }]) }),
    github: {
      paginate: async () => issues,
      rest: {
        issues: { listForRepo: async () => ({ data: issues.slice(0, 100) }), create: async ({ title }) => created.push(title) },
        search: { repos: async (args) => ({ data: { items: search(args) } }) },
      },
    },
  });
  return { created, failed: core.failed };
}
const found = (owner, name, stars) => ({
  owner: { login: owner }, name, stargazers_count: stars, description: "d", html_url: "u", created_at: "2026-01-01", pushed_at: "2026-01-01",
});

test("discovery pages past already reviewed repos and remembers every past issue", async () => {
  const reviewed = Array.from({ length: 150 }, (_, i) => ({ body: `[x](https://github.com/seen/r${i})` }));
  const results = [
    ...Array.from({ length: 150 }, (_, i) => found("seen", `r${i}`, 1000 - i)),
    found("fresh", "tool", 5),
  ];
  const { created, failed } = await discover(({ page, per_page }) => results.slice((page - 1) * per_page, page * per_page), reviewed);
  assert.deepEqual(created, ["[Discovery] fresh/tool (5 stars)"]);
  assert.equal(failed, undefined);
});

test("discovery fails when a search fails, after reporting what it found", async () => {
  const { created, failed } = await discover(({ q }) => {
    if (q.includes("in:name")) throw new Error("rate limited");
    return [found("fresh", "tool", 5)];
  });
  assert.equal(created.length, 1);
  assert.match(failed, /1 of 3 searches failed:[\s\S]*rate limited/);
});

async function postVerdict(env) {
  const calls = {};
  const core = coreRecorder();
  await workflowScript("claude-review.yml", "Post verdict")({
    core,
    context: { ...context, payload: { pull_request: { number: 3 } } },
    process: { env: { HEAD_SHA: "abcdef0123", HAS_KEY: "true", OUTCOME: "success", ...env } },
    github: {
      paginate: async () => [],
      rest: {
        repos: { createCommitStatus: async (args) => { calls.status = args; } },
        issues: { createComment: async (args) => { calls.comment = args.body; } },
      },
    },
  });
  return { ...calls, failed: core.failed };
}

test("the Claude review blames the secret only when it is missing", async () => {
  assert.match((await postVerdict({ HAS_KEY: "false", OUTCOME: "skipped" })).status.description, /secret is not set/);
  const skipped = await postVerdict({ OUTCOME: "skipped" });
  assert.equal(skipped.status.state, "error");
  assert.match(skipped.status.description, /did not complete \(skipped\)/);
  assert.ok(skipped.failed);
});

test("a request for changes without findings still posts its summary", async () => {
  const { status, comment } = await postVerdict({ RESULT: '{"verdict":"request_changes","summary":"needs work"}' });
  assert.equal(status.state, "failure");
  assert.match(comment, /needs work/);
});

test("every bot write to main goes through the bypass app with [skip ci]", () => {
  // main is protected by a ruleset (PR + unit tests) whose only bot bypass is
  // the Hermes Atlas Bot app. A write made with GITHUB_TOKEN would be rejected;
  // a write without [skip ci] would start re-triggering push workflows.
  for (const name of workflowFiles) {
    const wf = fs.readFileSync(name, "utf-8");
    assert.match(wf, /uses: actions\/create-github-app-token@v2[\s\S]*?app-id: \$\{\{ vars\.ATLAS_BOT_APP_ID \}\}/, `${name} mints the app token`);
    assert.match(wf, /PUSH_TOKEN: \$\{\{ steps\.app-token\.outputs\.token \}\}/, `${name} pushes with the app token`);
    assert.match(wf, /persist-credentials: false/, `${name} keeps GITHUB_TOKEN out of the push`);
    const steps = Object.values(YAML.parse(wf).jobs)[0].steps;
    const minted = steps.findIndex((step) => step.id === "app-token");
    const installed = steps.findIndex((step) => step.run?.startsWith("npm"));
    assert.ok(minted > installed, `${name} mints the bypass token after installing dependencies`);
    const commits = wf.match(/git commit -m "[^"]*"/g) || [];
    assert.ok(commits.length > 0, `${name} commits`);
    for (const c of commits) assert.match(c, /\[skip ci\]"$/, `${name}: ${c}`);
  }
  const intake = fs.readFileSync(".github/workflows/validate-repo-suggestion.yml", "utf-8");
  assert.match(intake, /getOctokit\(process\.env\.MERGE_TOKEN\)/);
  assert.equal((intake.match(/MERGE_TOKEN: \$\{\{ steps\.app-token\.outputs\.token \}\}/g) || []).length, 2, "intake + recovery merge with the app");
  assert.match(fs.readFileSync(".github/workflows/release-monitor.yml", "utf-8"), /MERGE_TOKEN: \$\{\{ steps\.app-token\.outputs\.token \}\}/);
  for (const script of ["scripts/sync-releases.js", "scripts/recover-repo-submissions.js"]) {
    const src = fs.readFileSync(script, "utf-8");
    assert.match(src, /mergeClient\.request\("PUT", `\/repos\/\$\{repository\}\/pulls\/\$\{pull\.number\}\/merge`/, `${script} merges with mergeClient`);
    assert.match(src, /commit_title: `[^`]*\[skip ci\]`/, `${script} merge commit skips CI`);
  }
});

test("steps that call getOctokit run on github-script v9 (v8 does not inject it)", () => {
  // #1501 sat unmerged because the intake merge step called getOctokit on v8:
  // "getOctokit is not defined", caught and logged as a failed merge attempt.
  for (const file of fs.readdirSync(".github/workflows")) {
    const steps = fs.readFileSync(`.github/workflows/${file}`, "utf-8").split(/\n\s+- name: /);
    for (const step of steps.filter((s) => /getOctokit\(/.test(s))) {
      assert.match(step, /uses: actions\/github-script@v9/, `${file}: "${step.split("\n")[0]}" calls getOctokit but is not on github-script@v9`);
    }
  }
});

test("bot PR branch commits skip pull_request runs", () => {
  // Runs on GITHUB_TOKEN PRs are held for approval, never execute, and turn
  // into zero-job failures when the PR closes (#1526).
  for (const [file, pattern] of [
    [".github/workflows/validate-repo-suggestion.yml", /message: `Add [^`]*\[skip ci\]/],
    ["scripts/recover-repo-submissions.js", /message: `Refresh validator PR[^`]*\[skip ci\]`/],
    ["scripts/sync-releases.js", /message: `Add Hermes Agent release notes:[^`]*\[skip ci\]`/],
  ]) {
    assert.match(fs.readFileSync(file, "utf-8"), pattern, file);
  }
});
