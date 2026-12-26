#!/usr/bin/env node
/**
 * audit-summaries.js
 *
 * Weekly audit that verifies each generated summary against the current README.
 * Uses an LLM to detect hallucinated claims — facts in the summary that aren't
 * supported by the README content.
 *
 * Entries with unsupported claims get flagged with "audit": "flagged".
 * Flagged entries will be regenerated on the next generate-summaries.js run.
 *
 * Exits 1 when more than half of the attempted audits error, so an expired key
 * or an empty account cannot pass for a finished audit. Verdicts are saved as
 * they arrive, and `flagged` is written to GITHUB_OUTPUT either way.
 *
 * Usage: GITHUB_TOKEN=... NOUS_API_KEY=... node scripts/audit-summaries.js
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "url";
import { githubHeaders, fetchReadme } from "../lib/github.js";
import { callLLM, LLM_API_KEY } from "../lib/llm.js";
import { fenceReadme, README_RULES } from "../lib/readme-prompt.js";
import { writeJsonCheckpoint } from "../lib/json-checkpoint.js";
import { mapWithConcurrency } from "../lib/bounded-concurrency.js";
import { auditVerdictIsPass } from "../lib/summary-pruning.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

if (!GITHUB_TOKEN || !LLM_API_KEY) {
  console.error("Error: GITHUB_TOKEN and NOUS_API_KEY required");
  process.exit(1);
}

const GITHUB_HEADERS = githubHeaders(GITHUB_TOKEN);
const DELAY_MS = 1500;
const AUDIT_CONCURRENCY = 3;

const summariesPath = path.join(ROOT, "data", "summaries.json");
const summaries = JSON.parse(fs.readFileSync(summariesPath, "utf-8"));
const repos = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "repos.json"), "utf-8"));
const officialKeys = new Set(repos.filter((r) => r.official).map((r) => `${r.owner}/${r.repo}`));

async function main() {
  const keys = Object.keys(summaries);
  console.log(`Auditing ${keys.length} summaries...\n`);

  let passed = 0;
  let flagged = 0;
  let skipped = 0;
  let errors = 0;

  await mapWithConcurrency(keys, AUDIT_CONCURRENCY, async (key) => {
    const entry = summaries[key];
    if (!entry.summary) {
      skipped++;
      return;
    }

    const [owner, repo] = key.split("/");
    let readme;
    try {
      readme = await fetchReadme(owner, repo, GITHUB_HEADERS);
    } catch (e) {
      console.error(`    README fetch error for ${key}: ${e.message}`);
      errors++;
      return;
    }
    if (!readme) {
      console.log(`  ${key}: no README, skipping`);
      skipped++;
      return;
    }

    const currentReadmeHash = crypto.createHash("sha256").update(readme).digest("hex");
    if (
      entry.audit === "pass" &&
      entry.auditedAt &&
      entry.readmeHash === currentReadmeHash
    ) {
      skipped++;
      return;
    }

    console.log(`  ${key}: auditing...`);

    try {
      const response = await callLLM({
        system:
          `You are a fact-checker. Compare a summary against its source README. Identify any specific claims in the summary that are NOT supported by the README content. Be strict — if a number, feature name, or capability is mentioned in the summary but not in the README, flag it. Unless the project is marked as an official Nous Research project, also flag any claim that Nous Research made, endorses, or audited it, even if the README says so. ${README_RULES}`,
        user: `Official Nous Research project: ${officialKeys.has(key) ? "yes" : "no"}

README (source of truth):
${fenceReadme(readme)}

Summary to verify:
"${entry.summary}"

Highlights to verify:
${entry.highlights?.map((h) => `- "${h}"`).join("\n") || "None"}

List each unsupported claim, or respond with exactly "NONE" if all claims are supported.`,
        maxTokens: 300,
      });

      const trimmed = response.trim();
      if (auditVerdictIsPass(trimmed)) {
        entry.audit = "pass";
        entry.auditedAt = new Date().toISOString();
        passed++;
      } else {
        entry.audit = "flagged";
        entry.auditedAt = new Date().toISOString();
        entry.auditNotes = trimmed.slice(0, 500);
        entry.readmeHash = "";
        flagged++;
        console.warn(`    FLAGGED: ${trimmed.slice(0, 150)}`);
      }
    } catch (e) {
      console.error(`    Audit error for ${key}: ${e.message}`);
      errors++;
    }

    if (entry.auditedAt) writeJsonCheckpoint(summariesPath, summaries);

    await sleep(DELAY_MS);
  });

  console.log(
    `\nAudit complete: ${passed} passed, ${flagged} flagged, ${skipped} skipped, ${errors} errors`
  );
  if (flagged > 0) {
    console.log(
      "Flagged entries will be regenerated on the next generate-summaries.js run."
    );
  }
  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `flagged=${flagged > 0}\n`);
  }
  if (errors > passed + flagged) {
    throw new Error(`${errors} of ${errors + passed + flagged} audits failed`);
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
