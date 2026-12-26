// Gate for data/skills.json — the curated Skills Hub join between hand-picked
// use-case groups ("coding", "writing", ...) and the Atlas catalog
// (data/repos.json). Mirrors scripts/validate-use-cases.js.
//
// Invariants that matter and aren't obvious from reading the file:
//
//  1. Every skill must reference a repo already accepted into the Atlas
//     catalog — same "no generic recommendations" rule as use-cases.json.
//  2. A skill's repo must actually be categorized under "Skills & Skill
//     Registries" unless the curator explicitly flags it crossCategory —
//     otherwise the hub silently pulls in unrelated tooling.
//  3. Use-case group slugs must not collide with data/use-cases.json slugs, so
//     a slug names one thing across the two "I want to build X" surfaces.
//  4. Each group needs >=2 skills (a group of one is a single card, not a
//     grouping) and at most one topPick (the hub renders one hero per group).

import { checkGroupMembership, checkGroups, checkIsoDate, isNonEmptyString, isPlainObject } from "../lib/validation.js";

export const SKILLS_CATEGORY = "Skills & Skill Registries";
export const VALID_TYPES = ["skill", "plugin", "registry", "collection"];
export const MIN_GROUP_SKILLS = 2;

/**
 * @param {unknown} skillsData     parsed data/skills.json
 * @param {Array} reposData        parsed data/repos.json
 * @param {Array} useCasesData     parsed data/use-cases.json
 * @returns {string[]} human-readable errors; empty means valid
 */
export function validateSkills(skillsData, reposData, useCasesData) {
  const errors = [];

  if (!isPlainObject(skillsData)) {
    return ["data/skills.json must contain a top-level object"];
  }

  // ── top-level fields ──
  checkIsoDate(errors, "updatedAt", skillsData.updatedAt);

  if (!isNonEmptyString(skillsData.testedAgainst) || !skillsData.testedAgainst.trim().startsWith("v")) {
    errors.push('testedAgainst must be a non-empty string starting with "v" (e.g. "v0.20.4")');
  }

  const useCases = Array.isArray(skillsData.useCases) ? skillsData.useCases : null;
  if (!useCases || useCases.length === 0) {
    errors.push("useCases must be a non-empty array");
  }

  const skills = Array.isArray(skillsData.skills) ? skillsData.skills : null;
  if (!skills || skills.length === 0) {
    errors.push("skills must be a non-empty array");
  }

  if (!useCases || !skills) {
    return errors;
  }

  const groupSlugs = checkGroups(errors, useCases);
  for (const { slug } of Array.isArray(useCasesData) ? useCasesData : []) {
    if (groupSlugs.has(slug)) {
      errors.push(`useCases[${slug}] slug "${slug}" collides with a slug already defined in data/use-cases.json`);
    }
  }

  // ── skills ──
  const repoCategory = new Map(
    (Array.isArray(reposData) ? reposData : []).map((r) => [`${r.owner}/${r.repo}`, r.category])
  );

  const seenRepoEntries = new Set();
  const members = [];

  skills.forEach((skill, index) => {
    const key = isNonEmptyString(skill?.owner) && isNonEmptyString(skill?.repo)
      ? `${skill.owner}/${skill.repo}`
      : null;
    const label = key ? `skills[${key}]` : `skills[${index}]`;

    if (!isPlainObject(skill)) {
      errors.push(`${label} entry must be an object`);
      return;
    }

    if (!isNonEmptyString(skill.owner) || !isNonEmptyString(skill.repo)) {
      errors.push(`${label} owner and repo must both be non-empty strings`);
      return;
    }
    members.push({ label, name: key, entry: skill });

    if (seenRepoEntries.has(key)) {
      errors.push(`${label} duplicate skill entry for ${key}`);
    } else {
      seenRepoEntries.add(key);
    }

    if (!repoCategory.has(key)) {
      errors.push(
        `${label} ${key} is not in data/repos.json — skills hub entries may only reference repos already accepted into Atlas`
      );
    } else {
      const category = repoCategory.get(key);
      if (category !== SKILLS_CATEGORY && skill.crossCategory !== true) {
        errors.push(
          `${label} ${key} is categorized "${category}", not "${SKILLS_CATEGORY}" — set crossCategory: true if this is intentional`
        );
      }
    }

    if (!VALID_TYPES.includes(skill.type)) {
      errors.push(`${label} type must be one of: ${VALID_TYPES.join(", ")}`);
    }

    if ((skill.type === "skill" || skill.type === "plugin") && !isNonEmptyString(skill.install)) {
      errors.push(`${label} install is required and must be non-empty when type is "${skill.type}"`);
    }

    if (!isNonEmptyString(skill.verdict)) {
      errors.push(`${label} verdict must be a non-empty string`);
    }
  });

  checkGroupMembership(errors, members, groupSlugs, { noun: "skill", minimum: MIN_GROUP_SKILLS });

  return errors;
}
