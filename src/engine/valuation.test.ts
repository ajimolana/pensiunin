import { describe, expect, it } from "vitest";
import fixtures from "./__fixtures__/danapensiun.json";
import { METHODS, valuate, validate, type Method, type ValuationInput } from "./valuation";

/**
 * The fixtures come from danapensiun's own engine (scripts/gen_fixtures.py),
 * which uses Python Decimal. Doubles agree with it to about 1e-14, far below
 * the rupiah cents shown in the app.
 */
const REL_TOL = 1e-10;
/** A liability of exactly 0 at entry age comes out as about 1e-9 after cancellation. */
const ABS_TOL = 1e-6;

function expectClose(actual: number, expected: number | string, label: string) {
  const want = Number(expected);
  expect(Math.abs(actual - want), `${label}: ${actual} vs ${expected}`).toBeLessThan(
    REL_TOL * Math.abs(want) + ABS_TOL,
  );
}

type FixtureInput = (typeof fixtures)[number]["input"];

/** danapensiun took the salary at entry age; Pensiunin takes today's salary. */
function toInput(c: FixtureInput): ValuationInput {
  const s = c.s / 100;
  return {
    sex: c.sex as "L" | "P",
    entryAge: c.e,
    valuationAge: c.x,
    retirementAge: c.r,
    salary: c.salary * (1 + s) ** (c.x - c.e),
    interestRate: c.i / 100,
    salaryIncrease: s,
    accrualRate: c.k / 100,
  };
}

describe.each(fixtures)("$input.name", (fx) => {
  const result = valuate(toInput(fx.input));
  /**
   * danapensiun valued B_r as one payment at r. Pensiunin pays B_r a year for
   * life, so every present value is danapensiun's times ä_r^(12).
   */
  const factor = result.retirementAnnuity;

  it("commutation table matches danapensiun", () => {
    expect(result.commutation).toHaveLength(fx.commutation.length);
    for (const want of fx.commutation) {
      const got = result.commutation[want.x];
      expectClose(got.lx, want.lx, `l_${want.x}`);
      expectClose(got.Dx, want.Dx, `D_${want.x}`);
      expectClose(got.Nx, want.Nx, `N_${want.x}`);
    }
  });

  it("benefit matches danapensiun; lump sum is B_r ä_r^(12)", () => {
    const { D, N } = result;
    expectClose(result.salaryBeforeRetirement ?? NaN, fx.metrics.salaryBeforeRetirement, "S_{r-1}");
    expectClose(result.benefit, fx.metrics.benefit, "B_r");
    expectClose(result.retirementAnnuity, N.retirement / D.retirement - 11 / 24, "ä_r^(12)");
    expectClose(result.lumpSum, Number(fx.metrics.benefit) * factor, "lump sum");
    expectClose(result.monthlyBenefit * 12, result.benefit, "monthly");
  });

  it("EAN and PUC are danapensiun's values times ä_r^(12)", () => {
    expectClose(result.pvfbEntry, Number(fx.metrics.pvfbEntry) * factor, "PVFB_e");
    expectClose(result.pvfbNow, Number(fx.metrics.pvfbNow) * factor, "PVFB_x");
    fx.rows.forEach((want, idx) => {
      const got = result.rows[idx];
      expect(got.age).toBe(want.age);
      expectClose(got.pvfb, Number(want.pvfb) * factor, `PVFB ${want.age}`);
      expectClose(got.nc.ean ?? NaN, Number(want.ncEan) * factor, `NC EAN ${want.age}`);
      expectClose(got.al.ean ?? NaN, Number(want.alEan) * factor, `AL EAN ${want.age}`);
      expectClose(got.nc.puc ?? NaN, Number(want.ncPuc) * factor, `NC PUC ${want.age}`);
      expectClose(got.al.puc ?? NaN, Number(want.alPuc) * factor, `AL PUC ${want.age}`);
    });
  });

  /**
   * The test every funding method must pass: the fund at the start of a year
   * plus that year's contribution, grown with interest and shared among the
   * survivors, equals next year's liability, and at r it equals the lump sum.
   */
  it.each(METHODS)("%s funds exactly the lump sum at retirement", (m: Method) => {
    const { e, x, r } = fx.input;
    const i = result.input.interestRate;
    const start = m === "aan" ? x : e;
    const al = (age: number) => (age === r ? result.lumpSum : (result.rows[age - e].al[m] as number));
    for (let age = start; age < r; age++) {
      const row = result.rows[age - e];
      const p = result.commutation[age + 1].lx / result.commutation[age].lx;
      expectClose(((row.al[m] as number) + (row.nc[m] as number)) * (1 + i), p * al(age + 1), `${m} at ${age}`);
    }
  });

  it("AAN starts at the valuation age with the accrued liability", () => {
    const { e, x } = fx.input;
    result.rows.filter((row) => row.age < x).forEach((row) => expect(row.nc.aan).toBeNull());
    expectClose(result.now.al.aan, result.rows[x - e].al.puc as number, "AL AAN = AL PUC at x");
    result.rows
      .filter((row) => row.age >= x)
      .forEach((row) => expectClose(row.nc.aan as number, result.now.nc.aan, `NC AAN level at ${row.age}`));
  });

  it("future contributions add NC from x to r - 1", () => {
    const { e, x } = fx.input;
    for (const m of METHODS) {
      const sum = result.rows.slice(x - e).reduce((s, row) => s + (row.nc[m] as number), 0);
      expectClose(result.futureContributions[m], sum, m);
    }
  });
});

describe("AAN", () => {
  it("equals EAN when the participant joins today", () => {
    const base = toInput(fixtures[0].input);
    const result = valuate({ ...base, entryAge: base.valuationAge });
    expectClose(result.now.nc.aan, result.now.nc.ean, "NC");
    expectClose(result.now.al.aan, 0, "AL");
  });
});

describe("target benefit", () => {
  const base = toInput(fixtures[0].input);
  const salaryBased = valuate(base);

  it("replaces B_r and scales every value with it", () => {
    const target = valuate({ ...base, targetBenefit: salaryBased.benefit * 2 });
    expect(target.salaryBeforeRetirement).toBeNull();
    expect(target.benefit).toBeCloseTo(salaryBased.benefit * 2, 6);
    target.rows.forEach((row, idx) => {
      for (const m of METHODS) {
        const before = salaryBased.rows[idx];
        if (before.nc[m]) expect((row.nc[m] as number) / (before.nc[m] as number)).toBeCloseTo(2, 12);
        if (before.al[m]) expect((row.al[m] as number) / (before.al[m] as number)).toBeCloseTo(2, 12);
      }
    });
  });

  it("is ignored when empty or zero", () => {
    expect(valuate({ ...base, targetBenefit: 0 }).benefit).toBe(salaryBased.benefit);
    expect(valuate({ ...base, targetBenefit: null }).benefit).toBe(salaryBased.benefit);
  });
});

describe("validate", () => {
  const base = toInput(fixtures[0].input);

  it("accepts the defaults", () => {
    expect(validate(base)).toEqual([]);
  });

  it("rejects inconsistent ages", () => {
    expect(validate({ ...base, valuationAge: 65 })).toHaveLength(1);
    expect(validate({ ...base, valuationAge: 25 })).toHaveLength(1);
    expect(validate({ ...base, entryAge: 66, valuationAge: 66 })).toHaveLength(2);
    expect(() => valuate({ ...base, valuationAge: 70 })).toThrow(RangeError);
  });
});
