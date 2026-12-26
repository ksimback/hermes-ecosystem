import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { readExistingCorpus } from "../scripts/sync-user-stories.js";

test("readExistingCorpus returns null only when no corpus exists yet", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-stories-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, "user-stories.json");

  assert.equal(readExistingCorpus(file), null);
  fs.writeFileSync(file, '<<<<<<< HEAD\n{"stories":[]}\n');
  assert.throws(() => readExistingCorpus(file), SyntaxError);
  fs.writeFileSync(file, '{"count":3}');
  assert.throws(() => readExistingCorpus(file), /no stories array/);
  fs.writeFileSync(file, '{"stories":[{"id":"a"}]}');
  assert.deepEqual(readExistingCorpus(file).stories, [{ id: "a" }]);
});
