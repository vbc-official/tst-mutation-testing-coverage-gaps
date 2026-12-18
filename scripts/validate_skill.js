#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
  "id": "117",
  "slug": "tst-mutation-testing-coverage-gaps",
  "title": "Measuring Test Suite Strength Beyond Line Coverage with Mutation Testing",
  "description": "Evaluates true assertion quality using mutation testing (Stryker, mutmut, cargo-mutants) to find weak tests where lines execute without meaningful assertions.",
  "category": "Testing, Debugging & Quality",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Target Files",
      "detail": "High-criticality module(s) or changed files to mutate."
    },
    {
      "field": "Mutation Tool",
      "detail": "StrykerJS (JS/TS), `mutmut` (Python), `cargo-mutants` (Rust), or PIT (Java)."
    },
    {
      "field": "Test Command",
      "detail": "Fast unit test command covering the target files."
    },
    {
      "field": "Baseline Suite",
      "detail": "All existing unit tests must already pass before running mutation testing."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Confirm Clean Baseline and Scope Target Files",
      "actions": [
        "Run the unit test suite and ensure 100% of tests pass quickly.",
        "Scope mutation testing strictly to the target business-logic files (exclude config, types, and generated code)."
      ]
    },
    {
      "stepTitle": "Run the Mutation Engine",
      "actions": [
        "Execute Stryker / mutmut / cargo-mutants against the scoped files.",
        "Collect the mutation score: `Killed / (Total - Equivalent - Timeout)`."
      ]
    },
    {
      "stepTitle": "Triage Surviving Mutants",
      "actions": [
        "Inspect each `Survived` mutant (e.g., `>=` mutated to `>`, `&&` to `||`, string literal emptied, return value replaced).",
        "Classify each survivor as either a real test gap or an equivalent/non-functional mutant (e.g., log message text)."
      ]
    },
    {
      "stepTitle": "Write Targeted Assertions to Kill Real Survivors",
      "actions": [
        "Add boundary tests (e.g., exact equality `x == limit` to kill `>=` -> `>`) and negative assertions.",
        "Re-run mutation testing on the targeted file to confirm the mutants are now killed."
      ]
    },
    {
      "stepTitle": "Document Remaining Equivalent Mutants and Thresholds",
      "actions": [
        "Configure minimum mutation score thresholds or ignore rules for equivalent mutants in the tool config.",
        "Confirm the full unit test suite remains fast and green."
      ]
    }
  ],
  "rules": [
    "Mutation Score Formula: `Mutation Score (%) = (Killed + Timeout) / (Total Valid Mutants) * 100`.",
    "Scope Rule: Run mutation testing on critical domain modules or PR diffs, not entire monorepos on every commit.",
    "Boundary Kill Rule: Every `<`, `<=`, `>`, `>=` branch in critical logic should have an exact-boundary test."
  ],
  "pitfalls": [
    "Running mutation testing across an entire repository with slow integration tests, taking hours.",
    "Chasing 100% mutation score by writing brittle tests that assert exact debug log strings.",
    "Adding assertions that duplicate the implementation instead of verifying domain outcomes."
  ],
  "checklist": [
    "Scoped mutation report with initial and final mutation scores.",
    "List of surviving mutants triaged into real gaps vs equivalent mutants.",
    "New boundary and negative tests killing high-risk surviving mutants.",
    "All unit tests passing cleanly."
  ]
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
