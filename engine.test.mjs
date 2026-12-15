import test from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";
test("reversal despite improvement", () => {
  const x = structuredClone(example);
  let s = analyze(x).summary[0];
  assert.ok(s.reversal);
  assert.ok(Math.abs(s.residual) < 1e-12);
});
test("entry effect", () => {
  const x = structuredClone(example);
  x.groups[0].n0 = x.groups[0].yes0 = 0;
  assert.equal(analyze(x).effects[0].turnover, 0.2 * 0.9);
});
test("impossible success count", () => {
  const x = structuredClone(example);
  x.groups[0].yes1 = 91;
  assert.throws(() => analyze(x));
});

test("Population shares use each period’s denominator, including entrants", () => {
  const x = structuredClone(example);
  const y = analyze(x).effects[0];
  assert.equal(y.shareBefore, 0.1);
  assert.equal(y.shareAfter, 0.9);
  x.groups[0].n0 = x.groups[0].yes0 = 0;
  assert.equal(analyze(x).effects[0].shareBefore, 0);
  assert.equal(analyze(x).effects[1].shareBefore, 1);
});

test("fixed mixes expose growth behind the declining aggregate", () => {
  const y = analyze(example);
  assert.ok(y.summary[0].change < 0);
  for (const r of y.standardized) {
    assert.ok(Math.abs(r.changeMin - 0.1) < 1e-12);
    assert.equal(r.direction, "increase");
  }
  assert.ok(Math.abs(y.standardized[2].afterMax - 0.55) < 1e-12);
});
test("disjoint groups admit either direction for the pooled population", () => {
  const groups = [
    { name: "A", n0: 2, yes0: 1, n1: 0, yes1: 0 },
    { name: "B", n0: 0, yes0: 0, n1: 2, yes1: 1 },
  ];
  const r = analyze({ groups }).standardized[2];
  assert.equal(r.changeMin, -0.5);
  assert.equal(r.changeMax, 0.5);
  assert.equal(r.direction, "uncertain");
});
test("pooled mix weights people, not periods", () => {
  const x = structuredClone(example);
  x.groups[1].n1 = 110;
  x.groups[1].yes1 = 99;
  assert.ok(Math.abs(analyze(x).standardized[2].beforeMin - (0.1 / 3 + 1.6 / 3)) < 1e-12);
});

test("exact success rates give ordered unit bounds for nine groups", () => {
  const groups = Array.from({ length: 9 }, (_, i) => ({ name: "g" + i, n0: 1, yes0: 1, n1: 1, yes1: 1 }));
  for (const row of analyze({ groups }).standardized)
    assert.deepEqual([row.beforeMin, row.beforeMax, row.afterMin, row.afterMax], [1, 1, 1, 1]);
});
test("sources of missing weight reconcile across reference populations", () => {
  const x = structuredClone(example);
  x.groups[1].n0 = 0;
  x.groups[1].yes0 = 0;
  const y = analyze(x);
  assert.deepEqual(
    y.missingWeights.map((r) => [r.mix, r.name, r.period]),
    [
      ["after", "Returning", "before"],
      ["pooled", "Returning", "before"],
    ],
  );
  assert.equal(y.missingWeights[0].weight, y.standardized[1].missingBefore);
});
