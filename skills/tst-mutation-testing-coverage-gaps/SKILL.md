---
name: tst-mutation-testing-coverage-gaps
description: >-
  Use when: Critical business logic (billing, auth, permissions, pricing) has high line coverage but still suffers bugs. Evaluates true assertion quality using mutation testing (Stryker, mutmut, cargo-mutants) to find weak tests where lines execute without meaningful assertions. Produces: Scoped mutation report with initial and final mutation scores. | Kích hoạt khi cần: Đo lường chất lượng bộ test vượt trên Line Coverage với Mutation Testing - Đánh giá sức mạnh thực sự của assertion bằng mutation testing (Stryker, mutmut, cargo-mutants) để phát hiện những bài test chạy qua dòng code nhưng không kiểm chứng hành vi..
---

# Measuring Test Suite Strength Beyond Line Coverage with Mutation Testing (Đo lường chất lượng bộ test vượt trên Line Coverage với Mutation Testing)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** Testing, Debugging & Quality | **Repository:** `vbc-official/tst-mutation-testing-coverage-gaps`
> **VI Summary:** Đánh giá sức mạnh thực sự của assertion bằng mutation testing (Stryker, mutmut, cargo-mutants) để phát hiện những bài test chạy qua dòng code nhưng không kiểm chứng hành vi.

## 1. When to Use / Khi nào kích hoạt
- Critical business logic (billing, auth, permissions, pricing) has high line coverage but still suffers bugs.
- Auditing whether existing unit tests actually verify boundary conditions and return values.
- Improving test effectiveness on a high-value module without writing redundant tests.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Line coverage only proves code was executed, not that its behavior was asserted; mutation testing measures assertion strength.
- Run mutation testing incrementally on critical modules or changed files (`--mutate`) to keep runtimes fast.
- Focus on killing surviving mutants in business logic, conditionals, and boundary checks; ignore equivalent mutants.
- Treat mutation score as a diagnostic guide for missing assertions, not a vanity 100% KPI.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Target Files** | High-criticality module(s) or changed files to mutate. |
| **Mutation Tool** | StrykerJS (JS/TS), `mutmut` (Python), `cargo-mutants` (Rust), or PIT (Java). |
| **Test Command** | Fast unit test command covering the target files. |
| **Baseline Suite** | All existing unit tests must already pass before running mutation testing. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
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

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Mutation Score Formula: `Mutation Score (%) = (Killed + Timeout) / (Total Valid Mutants) * 100`.
- Scope Rule: Run mutation testing on critical domain modules or PR diffs, not entire monorepos on every commit.
- Boundary Kill Rule: Every `<`, `<=`, `>`, `>=` branch in critical logic should have an exact-boundary test.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Running mutation testing across an entire repository with slow integration tests, taking hours.
- [!] Chasing 100% mutation score by writing brittle tests that assert exact debug log strings.
- [!] Adding assertions that duplicate the implementation instead of verifying domain outcomes.

### Verification Checklist
- [ ] Scoped mutation report with initial and final mutation scores.
- [ ] List of surviving mutants triaged into real gaps vs equivalent mutants.
- [ ] New boundary and negative tests killing high-risk surviving mutants.
- [ ] All unit tests passing cleanly.
