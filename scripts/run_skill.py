#!/usr/bin/env python3
"""Python runner and input validator for tst-mutation-testing-coverage-gaps."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
