export function pruneObjectKeys(record, validKeys) {
  if (!record || typeof record !== "object") return [];
  const removed = [];
  for (const key of Object.keys(record)) {
    if (!validKeys.has(key)) {
      delete record[key];
      removed.push(key);
    }
  }
  return removed;
}

export function validateListEntries(entries) {
  for (const [key, summary] of Object.entries(entries)) {
    if (typeof summary !== "string" || summary.trim().length < 20) {
      throw new Error(`Invalid list summary for ${key}`);
    }
  }
}

/**
 * Which members of a list need a fresh entry. Regenerating only these, and
 * keeping every other entry verbatim, is what stops one README change from
 * rewording a whole 50-entry list on every build (#958).
 *
 * Returns every member when there is no usable prior pass (new list, or a
 * SUMMARY_VERSION bump). Otherwise returns members that have no entry or whose
 * repo summary is newer than the last list pass. `full` tells the caller which
 * case it is.
 */
export function listMembersNeedingEntries({ listSummary, memberKeys, summaries, version }) {
  const keys = [...memberKeys];
  if (!listSummary || listSummary.version !== version) {
    return { full: true, keys };
  }
  const entries = listSummary.entries || {};
  const generatedAt = Date.parse(listSummary.generatedAt || "") || 0;
  return {
    full: false,
    keys: keys.filter((key) => {
      if (typeof entries[key] !== "string") return true;
      const summaryGeneratedAt = Date.parse(summaries[key]?.generatedAt || "") || 0;
      return summaryGeneratedAt > generatedAt;
    }),
  };
}

const ALL_SUPPORTED =
  /^\W*(?:none\W+)?all (?:of the )?claims\b(?!.*\b(?:not|except|but|partially)\b)[^.\n]*\bsupported\b[^.\n]*\W*$/i;

const ACCURATE = /^\W*the summary is accurate\W*$/i;

/**
 * True only when the auditor's verdict is a bare "NONE" or "all claims are
 * supported". "None of the claims are supported" is a failed audit, so a NONE
 * with a sentence attached does not pass.
 */
export function auditVerdictIsPass(response) {
  const [intro, ...sections] = response.split(/(?:unsupported claims?|correction\/refinement)\s*:/i);
  const passes = (verdict) => /^\W*none\W*$/i.test(verdict) || ALL_SUPPORTED.test(verdict);
  if (sections.length === 0) return passes(intro);
  return (!/\w/.test(intro) || ACCURATE.test(intro)) && sections.every(passes);
}
