#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="117"
SKILL_SLUG="tst-mutation-testing-coverage-gaps"
REPO_URL="https://github.com/vbc-official/tst-mutation-testing-coverage-gaps.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Target Files" "High-criticality module(s) or changed files to mutate."
  printf '  - %s: %s\n' "Mutation Tool" "StrykerJS (JS/TS), `mutmut` (Python), `cargo-mutants` (Rust), or PIT (Java)."
  printf '  - %s: %s\n' "Test Command" "Fast unit test command covering the target files."
  printf '  - %s: %s\n' "Baseline Suite" "All existing unit tests must already pass before running mutation testing."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Scoped mutation report with initial and final mutation scores."
  printf '%s\n' "2. [ ] List of surviving mutants triaged into real gaps vs equivalent mutants."
  printf '%s\n' "3. [ ] New boundary and negative tests killing high-risk surviving mutants."
  printf '%s\n' "4. [ ] All unit tests passing cleanly."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
