# Changes

## 0.2.0 · 15 December 2026

Added fixed-composition comparisons and explicit bounds when a group has no observations in one period.

The example falls from 0.73 to 0.27 overall. With a fixed pooled mix the rates rise from 0.45 to 0.55.

The report names groups responsible for unobserved rates under each reference mix.

If Returning is absent before, its rate is missing for the after and pooled mixes but carries zero weight in the original mix.

Added file column mapping, row-level comparisons, redo, sortable results, static HTML reports and CLI comparisons. The original workspace schema is unchanged.

## 0.1.0 · Initial local edition

Separate shifts in group composition from changes inside groups when a headline rate jumps. Includes offline editing, example inputs, CLI, result exports and automated checks.
