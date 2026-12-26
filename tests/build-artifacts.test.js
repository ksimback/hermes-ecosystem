import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";

import {
  GENERATED_ARTIFACT_PATHS,
  REFRESHED_CONTENT_PATHS,
  git,
  stageGeneratedArtifacts,
} from "../lib/build-artifacts.js";

test("generated artifact manifest covers current build outputs", () => {
  assert.deepEqual(GENERATED_ARTIFACT_PATHS, [
    "index.html",
    "404.html",
    ...REFRESHED_CONTENT_PATHS.filter((file) => file.startsWith("drafts/")),
    "guide/",
    "dev/",
    "reports/",
    "privacy/",
    "about/",
    "masterclass/",
    "projects/",
    "lists/",
    "ecosystem/",
    "use-cases/",
    "skills/",
    "plugins/",
    "sitemap.xml",
    "robots.txt",
    "llms.txt",
    "llms-full.txt",
    "rss.xml",
    "data/repos.json",
    "data/summaries.json",
    "data/list-summaries.json",
  ]);
});

test("refreshSiteChrome walks the shared SITE_CHROME_ROOTS list", () => {
  const src = fs.readFileSync("scripts/build-pages.js", "utf-8");
  assert.match(src, /for \(const relDir of SITE_CHROME_ROOTS\) collect\(relDir\)/);
});

test("stages a refreshed mobile guide without weakening the unstaged-file guard", (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-artifacts-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  git(["init", "-q"], { cwd });

  for (const entry of [...GENERATED_ARTIFACT_PATHS, "guide/mobile/index.html"]) {
    const file = path.join(cwd, entry.endsWith("/") ? `${entry}index.html` : entry);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "old masthead\n");
  }
  git(["add", "."], { cwd });
  git(["-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", "fixture"], { cwd });

  fs.writeFileSync(path.join(cwd, "guide/mobile/index.html"), "refreshed masthead\n");
  stageGeneratedArtifacts({ cwd });
  assert.equal(git(["diff", "--cached", "--name-only"], { cwd }).trim(), "guide/mobile/index.html");

  fs.writeFileSync(path.join(cwd, "unexpected-output.json"), "{}\n");
  assert.throws(() => stageGeneratedArtifacts({ cwd }), /\?\? unexpected-output\.json/);
});

test("a tracked file outside the manifest that the build modified fails the guard", (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-artifacts-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  git(["init", "-q"], { cwd });
  for (const file of ["index.html", "package.json"]) fs.writeFileSync(path.join(cwd, file), "old\n");
  git(["add", "."], { cwd });
  git(["-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", "fixture"], { cwd });

  fs.writeFileSync(path.join(cwd, "index.html"), "new\n");
  stageGeneratedArtifacts({ cwd, paths: ["index.html"] });
  fs.writeFileSync(path.join(cwd, "package.json"), "new\n");
  assert.throws(() => stageGeneratedArtifacts({ cwd, paths: ["index.html"] }), / M package\.json/);
});
