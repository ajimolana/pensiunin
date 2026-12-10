import { describe, expect, it } from "vitest";
import { lifetimePath } from "@/lib/lifetime";
import { DEFAULT_PARAMS, type Params } from "@/lib/params";
import { INFLATION, PAYOUT_AGE, computePlan, monthlyAnnuityCertain, savingsPension } from "@/lib/plan";

function run(params: Params) {
  const plan = computePlan(params);
  if (!plan) throw new Error("invalid params");
  return { ...plan, path: lifetimePath(params, plan.result, plan.savings) };
}

const SAVER: Params = { ...DEFAULT_PARAMS, situation: "saver", joinAge: DEFAULT_PARAMS.currentAge };

describe("lifetimePath", () => {
  it("employee: peaks at the lump sum on retirement, then falls without running out", () => {
    const params = DEFAULT_PARAMS;
    const { result, path } = run(params);
    expect(path.points[0].age).toBe(params.joinAge);
    expect(path.peak).toBeCloseTo(result.lumpSum, 0);
    const after = path.points.filter((p) => p.age >= params.retirementAge);
    for (let k = 1; k < after.length; k++) expect(after[k].balance).toBeLessThan(after[k - 1].balance);
    expect(after.at(-1)?.balance).toBeGreaterThan(0);
    expect(path.runsOut).toBeNull();
  });

  it("employee joining later: nothing before the join age, contributions start then", () => {
    const params = { ...DEFAULT_PARAMS, currentAge: 30, joinAge: 35 };
    const { result, path } = run(params);
    expect(result.input.valuationAge).toBe(35);
    // Today's salary grown five years, so the pension matches one valued today with the same salary path.
    const today = run({ ...params, currentAge: 35, monthlySalary: params.monthlySalary * 1.05 ** 5 });
    expect(result.monthlyBenefit).toBeCloseTo(today.result.monthlyBenefit, 2);
    expect(result.now.al.ean).toBeCloseTo(0, 6);
    expect(path.points[0]).toEqual({ age: 30, balance: 0 });
    expect(path.points.find((p) => p.age === 35)?.balance).toBeCloseTo(0, 6);
  });

  it("saver: the money lasts exactly to the planned age, then the line sits at zero", () => {
    const { path } = run(SAVER);
    expect(path.points[0].age).toBe(SAVER.currentAge);
    expect(path.runsOut).toBeCloseTo(PAYOUT_AGE, 1);
    expect(path.points.at(-1)).toEqual({ age: 100, balance: 0 });
  });

  it("saver: savings already held start the curve above zero and cut the deposit", () => {
    const none = run(SAVER);
    const some = run({ ...SAVER, currentSavings: 200_000_000 });
    expect(some.path.points[0].balance).toBe(200_000_000);
    expect(some.savings.monthlyDeposit).toBeLessThan(none.savings.monthlyDeposit);
    expect(some.path.peak).toBeCloseTo(none.path.peak, 0);
  });
});

describe("computePlan (saver)", () => {
  it("a monthly goal is in today's money and grows with prices to retirement", () => {
    const { result } = run(SAVER);
    const years = SAVER.retirementAge - SAVER.currentAge;
    expect(result.monthlyBenefit).toBeCloseTo(SAVER.targetMonthly * (1 + INFLATION) ** years, 2);
  });

  it("a total goal is the balance at retirement as is", () => {
    const { result, path } = run({ ...SAVER, targetMode: "total", targetTotal: 3_000_000_000 });
    expect(result.lumpSum).toBeCloseTo(3_000_000_000, 0);
    expect(path.peak).toBeCloseTo(3_000_000_000, 0);
    expect(path.runsOut).toBeCloseTo(PAYOUT_AGE, 1);
  });

  it("leaves the employee valuation untouched", () => {
    const { result } = run(DEFAULT_PARAMS);
    expect(result.retirementAnnuity).toBeCloseTo(result.lumpSum / result.benefit, 10);
    expect(result.monthlyBenefit).toBeCloseTo(result.benefit / 12, 6);
  });
});

describe("savingsPension", () => {
  it("grows today's savings to retirement and spreads them until PAYOUT_AGE", () => {
    const params = { ...DEFAULT_PARAMS, currentSavings: 100_000_000 };
    const { interestPct, retirementAge, currentAge } = params;
    const grown = params.currentSavings * (1 + interestPct / 100) ** (retirementAge - currentAge);
    const factor = monthlyAnnuityCertain(interestPct / 100, (PAYOUT_AGE - retirementAge) * 12);
    expect(savingsPension(params)).toBeCloseTo(grown / factor, 2);
    expect(savingsPension(DEFAULT_PARAMS)).toBe(0);
  });
});

describe("late retirement", () => {
  it("still gives a plan past PAYOUT_AGE, for savers and employees", () => {
    for (const params of [SAVER, DEFAULT_PARAMS]) {
      const { result, path } = run({ ...params, retirementAge: 99 });
      expect(result.monthlyBenefit).toBeGreaterThan(0);
      expect(Number.isFinite(result.lumpSum)).toBe(true);
      expect(path.points.every((p) => Number.isFinite(p.balance))).toBe(true);
    }
  });
});
