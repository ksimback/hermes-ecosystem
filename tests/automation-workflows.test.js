import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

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
    assert.doesNotMatch(group, /main-bot-push/, `${file} must not use the shared eviction-prone queue`);
    return group;
  });

  assert.equal(new Set(groups).size, groups.length, "every main-writing workflow has its own queue");
});

test("knowledge rebuild has a scheduled reconciliation path", () => {
  const workflow = fs.readFileSync(".github/workflows/rebuild-chunks.yml", "utf-8");
  assert.match(workflow, /schedule:[\s\S]{0,300}- cron: '20 6 \* \* \*'/);
  assert.match(workflow, /workflow_dispatch:/);
});

test("knowledge rebuild triggers on every data file build-chunks reads", () => {
  const workflow = fs.readFileSync(".github/workflows/rebuild-chunks.yml", "utf-8");
  const script = fs.readFileSync("scripts/build-chunks.js", "utf-8");

  // build-chunks.js synthesizes retrievable pages from JSON that isn't picked
  // up by the research/**-style globs. If it reads a data file the workflow
  // doesn't watch, edits land on the site but the KB keeps serving the old
  // content — silently, until someone notices the chatbot is wrong.
  for (const dataFile of ["use-cases.json", "user-stories.json", "repos.json"]) {
    if (script.includes(`"${dataFile}"`)) {
      assert.ok(
        workflow.includes(`data/${dataFile}`),
        `scripts/build-chunks.js reads data/${dataFile} — add it to rebuild-chunks.yml push paths`
      );
    }
  }
});

test("page build regenerates from latest main after a rejected push", () => {
  const workflow = fs.readFileSync(".github/workflows/build-pages.yml", "utf-8");
  assert.match(workflow, /Push rejected \(attempt \$attempt\).*regenerating from latest main/);
  assert.match(workflow, /git reset --hard origin\/main/);
  assert.match(workflow, /git clean -fd/);
  assert.match(workflow, /node scripts\/generate-summaries\.js/);
  assert.match(workflow, /node scripts\/build-pages\.js/);
  assert.match(workflow, /node scripts\/stage-build-artifacts\.js/);
  assert.doesNotMatch(workflow, /git pull --rebase origin main/);
});

test("bot-authored page builds dispatch smoke for the exact deployed commit", () => {
  const build = fs.readFileSync(".github/workflows/build-pages.yml", "utf-8");
  const smoke = fs.readFileSync(".github/workflows/post-deploy-smoke.yml", "utf-8");

  assert.match(build, /actions: write/);
  assert.match(build, /Dispatch post-deploy smoke/);
  assert.match(build, /-f target_sha="\$\(git rev-parse HEAD\)"/);
  assert.match(smoke, /target_sha:/);
  assert.match(smoke, /process\.env\.TARGET_SHA \|\| context\.sha/);
  assert.match(smoke, /github\.event_name == 'push' \|\| inputs\.target_sha != ''/);
});

test("docs mirror explicitly dispatches RAG ingestion after bot-authored pushes", () => {
  const workflow = fs.readFileSync(".github/workflows/refresh-docs.yml", "utf-8");
  assert.match(workflow, /actions: write/);
  assert.match(workflow, /Dispatch knowledge-base rebuild/);
  assert.match(workflow, /gh workflow run rebuild-chunks\.yml --ref main/);
  assert.match(workflow, /if: steps\.diff\.outputs\.changed == 'true'/);
});

test("daily monitor dispatches docs ingestion independently and resolves its notification", () => {
  const monitor = fs.readFileSync(".github/workflows/release-monitor.yml", "utf-8");
  const refresh = fs.readFileSync(".github/workflows/refresh-docs.yml", "utf-8");

  assert.match(monitor, /Dispatch docs mirror refresh/);
  assert.match(monitor, /gh workflow run refresh-docs\.yml --ref main/);
  assert.ok(
    monitor.indexOf("Dispatch docs mirror refresh") < monitor.indexOf("Check for new official docs changes"),
    "docs ingestion must not wait on release-independent API checks",
  );
  assert.match(monitor, /id: releases\s+continue-on-error: true/);
  assert.match(monitor, /Preserve release synchronization failure/);
  assert.match(monitor, /if: steps\.releases\.outcome == 'failure'/);
  assert.match(refresh, /Close processed docs-update notifications/);
  assert.match(refresh, /--label docs-update/);
  assert.match(refresh, /Official docs mirror is current after workflow run/);
});

test("release monitor retries transient GitHub API failures", () => {
  const monitor = fs.readFileSync(".github/workflows/release-monitor.yml", "utf-8");
  const githubScriptSteps = monitor.match(/uses: actions\/github-script@v\d+/g) || [];
  const retrySettings = monitor.match(/^\s+retries: 3$/gm) || [];
  const retryExemptions = monitor.match(/^\s+retry-exempt-status-codes: 400,401,403,404,422$/gm) || [];

  assert.equal(githubScriptSteps.length, 5);
  assert.equal(retrySettings.length, githubScriptSteps.length);
  assert.equal(retryExemptions.length, githubScriptSteps.length);
  assert.match(monitor, /cron: '17 \*\/6 \* \* \*'/);
});

test("release monitor does not fail freshness on optional notification outages", () => {
  const monitor = fs.readFileSync(".github/workflows/release-monitor.yml", "utf-8");
  for (const step of [
    "Check for new official docs changes",
    "Create issue for docs update",
    "Close resolved legacy release alerts",
    "Close release-monitor alert after recovery",
  ]) {
    const start = monitor.indexOf(`- name: ${step}`);
    const next = monitor.indexOf("\n      - name:", start + 1);
    const block = monitor.slice(start, next === -1 ? undefined : next);
    assert.ok(start >= 0, `${step} exists`);
    assert.match(block, /continue-on-error: true/, `${step} is informational housekeeping`);
  }
  assert.match(
    monitor,
    /- name: Escalate release-monitor failure\s+if: steps\.releases\.outcome == 'failure'/,
  );
  assert.doesNotMatch(monitor, /- name: Escalate release-monitor failure\s+if: failure\(\)/);
});

test("recoverable workflow alerts close after a green run", () => {
  for (const file of [
    ".github/workflows/build-pages.yml",
    ".github/workflows/rebuild-chunks.yml",
    ".github/workflows/refresh-docs.yml",
    ".github/workflows/rotate-featured.yml",
  ]) {
    const workflow = fs.readFileSync(file, "utf-8");
    assert.match(workflow, /Close prior failure alert after recovery/, file);
    assert.match(workflow, /if: success\(\)/, file);
  }
});

test("PR smoke can report failures and release monitor closes resolved legacy alerts", () => {
  const smoke = fs.readFileSync(".github/workflows/smoke-test-pr.yml", "utf-8");
  assert.match(smoke, /pull-requests: write/);

  const release = fs.readFileSync(".github/workflows/release-monitor.yml", "utf-8");
  assert.match(release, /Close resolved legacy release alerts/);
  assert.match(release, /Auto-merge failed on release PR/);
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

test("conflicted PRs are told once per head commit that CI is not running", () => {
  const alarm = fs.readFileSync(".github/workflows/pr-conflict-alarm.yml", "utf-8");
  assert.match(alarm, /pull-requests: write/);
  assert.match(alarm, /pr\.mergeable !== 'CONFLICTING'/);
  assert.match(alarm, /pr-conflict-alarm/);
  assert.match(alarm, /pr\.headRefOid/);
});

test("every bot write to main goes through the bypass app with [skip ci]", () => {
  // main is protected by a ruleset (PR + unit tests) whose only bot bypass is
  // the Hermes Atlas Bot app. A write made with GITHUB_TOKEN would be rejected;
  // a write without [skip ci] would start re-triggering push workflows.
  const pushers = ["build-pages", "rebuild-chunks", "refresh-docs", "audit-summaries", "rotate-featured"];
  for (const name of pushers) {
    const wf = fs.readFileSync(`.github/workflows/${name}.yml`, "utf-8");
    assert.match(wf, /uses: actions\/create-github-app-token@v2[\s\S]*?app-id: \$\{\{ vars\.ATLAS_BOT_APP_ID \}\}/, `${name} mints the app token`);
    assert.match(wf, /token: \$\{\{ steps\.app-token\.outputs\.token \}\}/, `${name} checks out with the app token`);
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
