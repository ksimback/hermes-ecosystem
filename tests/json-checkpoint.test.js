import test from "node:test";
import assert from "node:assert/strict";
import fs from "fs";
import os from "os";
import path from "path";
import { writeJsonCheckpoint } from "../lib/json-checkpoint.js";

test("writeJsonCheckpoint replaces an existing JSON file without leaving temp files", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-checkpoint-"));
  const target = path.join(directory, "summaries.json");
  try {
    fs.writeFileSync(target, '{"old":true}\n', "utf8");
    writeJsonCheckpoint(target, { current: true });
    assert.deepEqual(JSON.parse(fs.readFileSync(target, "utf8")), { current: true });
    assert.deepEqual(fs.readdirSync(directory), ["summaries.json"]);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("writeJsonCheckpoint falls back to copying when the target stays locked", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-checkpoint-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const target = path.join(directory, "summaries.json");
  const rename = t.mock.method(fs, "renameSync", () => {
    throw Object.assign(new Error("locked"), { code: "EPERM" });
  });
  writeJsonCheckpoint(target, { current: true });
  assert.equal(rename.mock.callCount(), 6);
  assert.deepEqual(JSON.parse(fs.readFileSync(target, "utf8")), { current: true });
  assert.deepEqual(fs.readdirSync(directory), ["summaries.json"]);
});

test("writeJsonCheckpoint does not hide other rename errors", (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-checkpoint-"));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  t.mock.method(fs, "renameSync", () => {
    throw Object.assign(new Error("disk full"), { code: "ENOSPC" });
  });
  assert.throws(() => writeJsonCheckpoint(path.join(directory, "summaries.json"), {}), /disk full/);
  assert.deepEqual(fs.readdirSync(directory), []);
});
