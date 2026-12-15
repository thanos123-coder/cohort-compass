# Cohort Compass

Engineering and data · Product report · Version 0.2.0 · 15 December 2026

**Separate shifts in group composition from changes inside groups when a headline rate jumps.**

## Who would open it

A product analyst finds that every established cohort improved yet the overall success rate fell. A large rise in the lower-rate group may explain the reversal.

## Compare rates at a fixed mix

The aggregate success rate falls while both observed groups improve. The existing additive decomposition explains why, but a colleague asks what the two rates would have been for the same mix. Substituting zero for missing rates in that exercise would silently bias the result.

Added fixed-composition comparisons and explicit bounds when a group has no observations in one period.

Select `standardized` in **Results**. Pick the before, after or pooled group weights. Read the change interval and missing weight together. An uncertain direction means the unobserved rates can prevent a firm conclusion.

**Worked example** — The example falls from 0.73 to 0.27 overall. With a fixed pooled mix the rates rise from 0.45 to 0.55.

## Research and comparison

* [US Census Bureau · Standardization and decomposition of rates](https://www.census.gov/library/publications/1993/demo/p23-186.html) — Holding composition fixed and decomposing a change into additive terms answer related, distinct questions. Show a comparable headline alongside contributions.

* [DemogAnr · Kitagawa decomposition](https://www.stat.ethz.ch/CRAN/web/packages/DemogAnr/refman/DemogAnr.html) — The documented two-component decomposition separates group-specific rate changes and population mix changes. Interpreting only the raw change can mask those differences.

The existing symmetric accounting is useful for attribution and separates group entry and exit. Direct standardization can also answer the practical question of whether improvement holds under last period’s audience, this period’s audience or the combined audience.

## Design and verification for version 0.2

Compare three fixed populations. Report the lowest and highest compatible rates and change under each population. Give a direction only if the entire interval supports it, with missing weight exposed explicitly.

Build weights from original counts, later counts and pooled counts. Multiply available rates by the same weight for both sides. A missing rate contributes anywhere from zero to one times that weight. Subtract opposite endpoints for the change interval. The computation is linear in groups and handles empty cells without inventing observations.

**Check this case** — The demo’s crude rates move from 0.73 to 0.27. At the original mix they move from 0.73 to 0.83, and with pooled weights from 0.45 to 0.55. For completely disjoint populations the pooled bounds must include zero change.

The range addresses absent rates only. Sampling variation and causal effects are outside the model. Pooled composition weights each record equally, so large periods have more influence.

**Implementation limits** — Intervals cover missing group rates only. They are not statistical confidence intervals.

## Follow-up review

The report names groups responsible for unobserved rates under each reference mix.

Use missingWeights to prioritize a group with high weight when deciding which observations to recover.

**Regression case** — If Returning is absent before, its rate is missing for the after and pooled mixes but carries zero weight in the original mix.

A missing rate is allowed to range from zero to one. The tool does not impute observations.

## Alternate example · Keep cohort sizes constant

Keep the original split of 10 new and 90 returning cases while retaining the later success rates of 20% and 90%. The total rises from 73% to 83% with no reversal.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `summary` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Compare each cohort’s share across periods before interpreting the total. A growing low-rate group can lower the aggregate while every shared cohort improves.

## Why build a separate tool

Separate the effects of changing group sizes and rates. Account for entries and exits before checking for a reversal.

Try that task with [evidentlyai/evidently](https://github.com/evidentlyai/evidently) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`cohort drift stars:>=1000`](https://github.com/search?type=repositories&q=cohort+drift+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`simpson paradox stars:1..999`](https://github.com/search?type=repositories&q=simpson+paradox+stars%3A1..999) returned 5 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`groups`** — name is a unique cohort, n0 and n1 are total cases before and after, yes0 and yes1 are successes in the same periods. Zero cases means absent.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Compute both population rates. For shared groups multiply rate change by average share and share change by average rate. Attribute entering and departing groups to a separate term. Check the summed contributions against the observed change and flag strict direction reversals.

## What to do with the result

Inspect contribution points by cohort and the reconciliation residual. Test a stable-population scenario before briefing the product team.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`groups`** — `name` (string), `n0` (number), `yes0` (number), `n1` (number), `yes1` (number)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`summary`** · 1 → 1 rows. `before`, `after`, `change`, `reversal`, `residual`.

* **`effects`** · 2 → 2 rows. `name`, `shared`, `shareBefore`, `shareAfter`, `before`, `after`, `rate`, `mix`, `turnover`.

* **`standardized`** · 3 → 3 rows. `mix`, `beforeMin`, `beforeMax`, `afterMin`, `afterMax`, `changeMin`, `changeMax`, `missingBefore`, `missingAfter`, `direction`.

* **`missingWeights`** · 0 → 0 rows. Empty in both examples.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

Shares depend on the supplied denominator. Groups must partition cases. This descriptive comparison does not establish cause or statistical significance.

## Acceptance cases

Unchanged shares give zero composition effect. A new group contributes its final weighted rate. Empty populations are rejected.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Reversal despite improvement
* Entry effect
* Impossible success count
* Population shares use each period’s denominator, including entrants
* Fixed mixes expose growth behind the declining aggregate
* Disjoint groups admit either direction for the pooled population
* Pooled mix weights people, not periods
* Exact success rates give ordered unit bounds for nine groups
* Sources of missing weight reconcile across reference populations

## Pilot before broader release

Ask analysts to reproduce an old reversal and compare unexplained residuals and time spent with spreadsheet calculations.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
