import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SCRIPT = new URL("../scripts/chunk-store-info.js", import.meta.url);

test("chunks:info gives a build date only when git can know it", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-chunk-info-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const origin = path.join(dir, "origin");
  const git = (cwd, date, ...args) =>
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...args], {
      cwd, stdio: "pipe", env: { ...process.env, GIT_COMMITTER_DATE: date, GIT_AUTHOR_DATE: date },
    });
  const info = (root) => execFileSync(process.execPath, ["scripts/chunk-store-info.js"], { cwd: root, encoding: "utf-8" });
  const meta = (root) => path.join(root, "data", "chunks-meta.json");

  fs.mkdirSync(path.join(origin, "scripts"), { recursive: true });
  fs.mkdirSync(path.join(origin, "data"));
  fs.writeFileSync(path.join(origin, "package.json"), '{"type":"module"}');
  fs.copyFileSync(SCRIPT, path.join(origin, "scripts", "chunk-store-info.js"));
  fs.writeFileSync(meta(origin), '{"model":"m","dimensions":4,"count":7,"chunks":[]}');
  const old = "2020-01-01T00:00:00Z";
  git(origin, old, "init", "-q");
  git(origin, old, "add", "-A");
  git(origin, old, "commit", "-qm", "old index");
  fs.writeFileSync(path.join(origin, "later.txt"), "x");
  const recent = new Date().toISOString();
  git(origin, recent, "add", "-A");
  git(origin, recent, "commit", "-qm", "unrelated");

  assert.match(info(origin), /Last build \(git\): 2020-01-01[\s\S]*WARNING: index is \d+ days old/);

  const shallow = path.join(dir, "shallow");
  git(dir, recent, "clone", "-q", "--depth", "1", pathToFileURL(origin).href, shallow);
  assert.match(info(shallow), /unknown — shallow clone/);

  fs.writeFileSync(meta(origin), '{"model":"m","dimensions":4,"count":8,"chunks":[]}');
  assert.match(info(origin), /Chunk count: +8\n.*rebuilt locally, not committed/);
});
