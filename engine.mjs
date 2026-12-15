function check(ok, msg) {
  if (!ok) throw new Error(msg);
}
function unique(rows, k) {
  let m = new Map();
  for (const r of rows) {
    let id = r[k];
    check((typeof id !== "string" || id.trim()) && !m.has(id), "Blank or duplicate " + k + " " + id);
    m.set(id, r);
  }
  return m;
}
function nat(x, min = 0, max = 1e7) {
  check(
    Number.isSafeInteger(x) && x >= min && x <= max,
    "Expected integer between " + min + " and " + max + ", got " + x,
  );
  return x;
}
function sum(a, f) {
  return a.reduce((s, x) => s + f(x), 0);
}
export const example = {
  groups: [
    { name: "New", n0: 10, yes0: 1, n1: 90, yes1: 18 },
    { name: "Returning", n0: 90, yes0: 72, n1: 10, yes1: 9 },
  ],
};
export function analyze({ groups }) {
  unique(groups, "name");
  let n = sum(groups, (g) => g.n0),
    m = sum(groups, (g) => g.n1);
  check(n > 0 && m > 0, "Need two populations");
  let effects = groups.map(({ name, n0, n1, yes0, yes1 }) => {
    nat(yes0, 0, nat(n0));
    nat(yes1, 0, nat(n1));
    let a = n0 ? yes0 / n0 : 0,
      b = n1 ? yes1 / n1 : 0,
      s = n0 / n,
      t = n1 / m,
      shared = n0 > 0 && n1 > 0;
    return {
      name,
      shared,
      shareBefore: s,
      shareAfter: t,
      before: n0 ? a : "absent",
      after: n1 ? b : "absent",
      rate: shared ? ((b - a) * (s + t)) / 2 : 0,
      mix: shared ? ((t - s) * (a + b)) / 2 : 0,
      turnover: shared ? 0 : b * t - a * s,
    };
  });
  let before = sum(groups, (g) => g.yes0) / n,
    after = sum(groups, (g) => g.yes1) / m,
    change = after - before,
    shared = effects.filter((x) => x.shared);
  const missingWeights = [];
  const standardized = ["before", "after", "pooled"].map((mix) => {
    const total = mix === "before" ? n : mix === "after" ? m : n + m;
    let missing0 = 0,
      missing1 = 0;
    const stable = () => {
      let sum = 0,
        compensation = 0;
      return {
        add(value) {
          const term = value - compensation,
            next = sum + term;
          compensation = next - sum - term;
          sum = next;
        },
        rate() {
          return Math.max(0, Math.min(1, sum / total));
        },
      };
    };
    const earlier = stable(),
      later = stable();
    for (const g of groups) {
      const size = mix === "before" ? g.n0 : mix === "after" ? g.n1 : g.n0 + g.n1;
      if (!size) continue;
      if (g.n0) earlier.add((size * g.yes0) / g.n0);
      else {
        missing0 += size;
        missingWeights.push({ mix, name: g.name, period: "before", weight: size / total });
      }
      if (g.n1) later.add((size * g.yes1) / g.n1);
      else {
        missing1 += size;
        missingWeights.push({ mix, name: g.name, period: "after", weight: size / total });
      }
    }
    const beforeMin = earlier.rate(),
      afterMin = later.rate(),
      missingBefore = missing0 / total,
      missingAfter = missing1 / total;
    const changeMin = afterMin - Math.min(1, beforeMin + missingBefore),
      changeMax = Math.min(1, afterMin + missingAfter) - beforeMin;
    const eps = Math.max(1, groups.length) * Number.EPSILON * 2;
    const direction =
      changeMin > eps
        ? "increase"
        : changeMax < -eps
          ? "decrease"
          : missingBefore + missingAfter
            ? "uncertain"
            : "no detectable change";
    return {
      mix,
      beforeMin,
      beforeMax: Math.min(1, beforeMin + missingBefore),
      afterMin,
      afterMax: Math.min(1, afterMin + missingAfter),
      changeMin,
      changeMax,
      missingBefore,
      missingAfter,
      direction,
    };
  });
  return {
    summary: [
      {
        before,
        after,
        change,
        reversal: shared.length > 0 && shared.every((x) => change * x.rate < 0),
        residual: change - sum(effects, (x) => x.rate + x.mix + x.turnover),
      },
    ],
    effects,
    standardized,
    missingWeights,
  };
}
