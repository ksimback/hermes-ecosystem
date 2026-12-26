import test from "node:test";
import assert from "node:assert/strict";
import {
  listMembersNeedingEntries,
  auditVerdictIsPass,
  pruneObjectKeys,
  validateListEntries,
} from "../lib/summary-pruning.js";

test("pruneObjectKeys removes dead entries without changing live summaries", () => {
  const summaries = {
    "live/repo": { summary: "keep" },
    "dead/repo": { summary: "remove" },
  };
  const removed = pruneObjectKeys(summaries, new Set(["live/repo"]));
  assert.deepEqual(removed, ["dead/repo"]);
  assert.deepEqual(summaries, { "live/repo": { summary: "keep" } });
});

test("auditVerdictIsPass recognizes explicit no-claim verdicts without masking findings", () => {
  assert.equal(auditVerdictIsPass("NONE"), true);
  assert.equal(auditVerdictIsPass("The summary is accurate. Unsupported claims: **NONE**"), true);
  assert.equal(auditVerdictIsPass("Correction/Refinement: all claims in the summary are supported."), true);
  assert.equal(auditVerdictIsPass("None.\n\nAll claims in the summary are supported by the README."), true);
  for (const finding of [
    "Unsupported claims: the summary invents MCP support",
    "None of the claims about MCP support are supported by the README.",
    "Unsupported claims: None of the numbers appear in the README",
    "Correction/Refinement: not all claims are supported",
    "Correction/Refinement: all claims are supported except the 40% speedup",
    "All claims are unsupported.",
    "Unsupported claims: says it has 500 stars\nCorrection/Refinement: none",
    '1. "Supports GPT" is not in the README.\n\nUnsupported claims: None',
  ]) {
    assert.equal(auditVerdictIsPass(finding), false, finding);
  }
});

test("validateListEntries rejects descriptions too short to be real", () => {
  validateListEntries({ "owner/one": "A complete and useful project summary." });
  assert.throws(
    () => validateListEntries({ "owner/one": "A complete and useful project summary.", "owner/two": "short" }),
    /Invalid list summary for owner\/two/,
  );
});

test("listMembersNeedingEntries returns only stale members, not the whole list (#958)", () => {
  const memberKeys = new Set(["a/fresh", "c/newer-summary", "d/no-entry"]);
  const text = "An existing list description for this repo.";
  const listSummary = {
    version: 1,
    generatedAt: "2026-10-20T00:00:00Z",
    entries: { "a/fresh": text, "c/newer-summary": text },
  };
  const summaries = {
    "a/fresh": { generatedAt: "2026-10-19T00:00:00Z" },
    "c/newer-summary": { generatedAt: "2026-10-21T00:00:00Z" },
    "d/no-entry": { generatedAt: "2026-10-19T00:00:00Z" },
  };
  assert.deepEqual(
    listMembersNeedingEntries({ listSummary, memberKeys, summaries, version: 1 }),
    { full: false, keys: ["c/newer-summary", "d/no-entry"] },
  );
  // Nothing stale: nothing to regenerate.
  assert.deepEqual(
    listMembersNeedingEntries({
      listSummary: { ...listSummary, entries: { ...listSummary.entries, "d/no-entry": text } },
      memberKeys, summaries: { ...summaries, "c/newer-summary": summaries["a/fresh"] }, version: 1,
    }).keys,
    [],
  );
});

test("listMembersNeedingEntries does a full pass on a new list or a version bump", () => {
  const memberKeys = new Set(["a/one", "b/two"]);
  assert.deepEqual(
    listMembersNeedingEntries({ listSummary: undefined, memberKeys, summaries: {}, version: 1 }),
    { full: true, keys: ["a/one", "b/two"] },
  );
  assert.deepEqual(
    listMembersNeedingEntries({
      listSummary: { version: 1, generatedAt: "2026-10-20T00:00:00Z", entries: {} },
      memberKeys, summaries: {}, version: 2,
    }),
    { full: true, keys: ["a/one", "b/two"] },
  );
});
