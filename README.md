# Cohort Compass

Separate shifts in group composition from changes inside groups when a headline rate jumps.

A product analyst finds that every established cohort improved yet the overall success rate fell. A large rise in the lower-rate group may explain the reversal.

## Compare rates at a fixed mix

Added fixed-composition comparisons and explicit bounds when a group has no observations in one period. The example falls from 0.73 to 0.27 overall. With a fixed pooled mix the rates rise from 0.45 to 0.55.

The report names groups responsible for unobserved rates under each reference mix.

![Cohort Compass offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `standardized` in Results. Pick the before, after or pooled group weights. Read the change interval and missing weight together. An uncertain direction means the unobserved rates can prevent a firm conclusion.

Use missingWeights to prioritize a group with high weight when deciding which observations to recover.

Intervals cover missing group rates only. They are not statistical confidence intervals. A missing rate is allowed to range from zero to one. The tool does not impute observations.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Keep cohort sizes constant** — Keep the original split of 10 new and 90 returning cases while retaining the later success rates of 20% and 90%. The total rises from 73% to 83% with no reversal.

Choose **Compare examples** to load the second case and inspect `summary`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Compare each cohort’s share across periods before interpreting the total. A growing low-rate group can lower the aggregate while every shared cohort improves.

## Input reference

- **`groups`** · name is a unique cohort, n0 and n1 are total cases before and after, yes0 and yes1 are successes in the same periods. Zero cases means absent.
  
  Headers — `name`, `n0`, `yes0`, `n1`, `yes1`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `summary` · 1 sample rows
- `effects` · 2 sample rows
- `standardized` · 3 sample rows
- `missingWeights` · 0 sample rows

First row of `standardized` from the included example

```json
{
  "mix": "before",
  "beforeMin": 0.73,
  "beforeMax": 0.73,
  "afterMin": 0.83,
  "afterMax": 0.83,
  "changeMin": 0.09999999999999998,
  "changeMax": 0.09999999999999998,
  "missingBefore": 0,
  "missingAfter": 0,
  "direction": "increase"
}
```

Inspect contribution points by cohort and the reconciliation residual. Test a stable-population scenario before briefing the product team.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv standardized
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace groups=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `cohort-compass --demo`. Remove it with `npm uninstall --global cohort-compass`.

## Method and limits

Compute both population rates. For shared groups multiply rate change by average share and share change by average rate. Attribute entering and departing groups to a separate term. Check the summed contributions against the observed change and flag strict direction reversals.

Shares depend on the supplied denominator. Groups must partition cases. This descriptive comparison does not establish cause or statistical significance.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
