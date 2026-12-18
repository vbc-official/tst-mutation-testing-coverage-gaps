import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
