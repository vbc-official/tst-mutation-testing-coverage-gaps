# Measuring Test Suite Strength Beyond Line Coverage with Mutation Testing (Đo lường chất lượng bộ test vượt trên Line Coverage với Mutation Testing)

> **Category / Danh mục:** Testing, Debugging & Quality | **Repository:** `vbc-official/tst-mutation-testing-coverage-gaps` | **License:** MIT

- **EN:** Evaluates true assertion quality using mutation testing (Stryker, mutmut, cargo-mutants) to find weak tests where lines execute without meaningful assertions.
- **VI:** **Đo lường chất lượng bộ test vượt trên Line Coverage với Mutation Testing** - Đánh giá sức mạnh thực sự của assertion bằng mutation testing (Stryker, mutmut, cargo-mutants) để phát hiện những bài test chạy qua dòng code nhưng không kiểm chứng hành vi.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Measuring Test Suite Strength Beyond Line Coverage with Mutation Testing** (**Đo lường chất lượng bộ test vượt trên Line Coverage với Mutation Testing**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Critical business logic (billing, auth, permissions, pricing) has high line coverage but still suffers bugs.
- Auditing whether existing unit tests actually verify boundary conditions and return values.
- Improving test effectiveness on a high-value module without writing redundant tests.

**Sample Prompts (EN / VI):**
- *"Use `tst-mutation-testing-coverage-gaps` to execute Measuring Test Suite Strength Beyond Line Coverage with Mutation Testing for my current project."*
- *"Áp dụng skill `tst-mutation-testing-coverage-gaps` (Đo lường chất lượng bộ test vượt trên Line Coverage với Mutation Testing) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Measuring Test Suite Strength Beyond Line Coverage with Mutation Testing."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Line coverage only proves code was executed, not that its behavior was asserted; mutation testing measures assertion strength.
- Run mutation testing incrementally on critical modules or changed files (`--mutate`) to keep runtimes fast.
- Focus on killing surviving mutants in business logic, conditionals, and boundary checks; ignore equivalent mutants.
- Treat mutation score as a diagnostic guide for missing assertions, not a vanity 100% KPI.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Target Files** | High-criticality module(s) or changed files to mutate. |
| **Mutation Tool** | StrykerJS (JS/TS), `mutmut` (Python), `cargo-mutants` (Rust), or PIT (Java). |
| **Test Command** | Fast unit test command covering the target files. |
| **Baseline Suite** | All existing unit tests must already pass before running mutation testing. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Target Files": "<High-criticality module(s) or changed files to m>",
  "Mutation Tool": "<StrykerJS (JS/TS), `mutmut` (Python), `cargo-mut>",
  "Test Command": "<Fast unit test command covering the target files>",
  "Baseline Suite": "<All existing unit tests must already pass before>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Confirm Clean Baseline and Scope Target Files
  - Run the unit test suite and ensure 100% of tests pass quickly.
  - Scope mutation testing strictly to the target business-logic files (exclude config, types, and generated code).

### Step 2: Run the Mutation Engine
  - Execute Stryker / mutmut / cargo-mutants against the scoped files.
  - Collect the mutation score: `Killed / (Total - Equivalent - Timeout)`.

### Step 3: Triage Surviving Mutants
  - Inspect each `Survived` mutant (e.g., `>=` mutated to `>`, `&&` to `||`, string literal emptied, return value replaced).
  - Classify each survivor as either a real test gap or an equivalent/non-functional mutant (e.g., log message text).

### Step 4: Write Targeted Assertions to Kill Real Survivors
  - Add boundary tests (e.g., exact equality `x == limit` to kill `>=` -> `>`) and negative assertions.
  - Re-run mutation testing on the targeted file to confirm the mutants are now killed.

### Step 5: Document Remaining Equivalent Mutants and Thresholds
  - Configure minimum mutation score thresholds or ignore rules for equivalent mutants in the tool config.
  - Confirm the full unit test suite remains fast and green.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Mutation Score Formula: `Mutation Score (%) = (Killed + Timeout) / (Total Valid Mutants) * 100`.
- Scope Rule: Run mutation testing on critical domain modules or PR diffs, not entire monorepos on every commit.
- Boundary Kill Rule: Every `<`, `<=`, `>`, `>=` branch in critical logic should have an exact-boundary test.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Running mutation testing across an entire repository with slow integration tests, taking hours.
- [!] Chasing 100% mutation score by writing brittle tests that assert exact debug log strings.
- [!] Adding assertions that duplicate the implementation instead of verifying domain outcomes.

### Verification Checklist
- [ ] Scoped mutation report with initial and final mutation scores.
- [ ] List of surviving mutants triaged into real gaps vs equivalent mutants.
- [ ] New boundary and negative tests killing high-risk surviving mutants.
- [ ] All unit tests passing cleanly.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/tst-mutation-testing-coverage-gaps.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\tst-mutation-testing-coverage-gaps` (Windows) or `~/.gemini/config/plugins/tst-mutation-testing-coverage-gaps` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/tst-mutation-testing-coverage-gaps/` into `.agents/skills/tst-mutation-testing-coverage-gaps` or `.claude/skills/tst-mutation-testing-coverage-gaps`.

### Repository Layout / Cấu trúc tệp
```text
tst-mutation-testing-coverage-gaps/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/tst-mutation-testing-coverage-gaps/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
