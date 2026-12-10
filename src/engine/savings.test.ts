import { describe, expect, it } from "vitest";
import { savingsPlan } from "./savings";

describe("savingsPlan", () => {
  it("without interest, splits the goal evenly over the months", () => {
    const plan = savingsPlan(120_000_000, 0, 40, 50);
    expect(plan.monthlyDeposit).toBeCloseTo(1_000_000, 6);
    expect(plan.totalDeposits).toBeCloseTo(120_000_000, 4);
  });

  it("reaches the goal exactly at retirement", () => {
    const plan = savingsPlan(1_000_000_000, 0.06, 30, 58);
    const last = plan.balances[plan.balances.length - 1];
    expect(last.age).toBe(58);
    expect(last.balance).toBeCloseTo(1_000_000_000, 2);
    expect(plan.balances[0]).toEqual({ age: 30, balance: 0 });
  });

  it("matches a month-by-month simulation", () => {
    const i = 0.07;
    const plan = savingsPlan(500_000_000, i, 45, 60);
    const j = (1 + i) ** (1 / 12) - 1;
    let balance = 0;
    for (let m = 0; m < 15 * 12; m++) balance = (balance + plan.monthlyDeposit) * (1 + j);
    expect(balance).toBeCloseTo(500_000_000, 2);
    expect(plan.totalDeposits).toBeLessThan(500_000_000);
  });

  it("lets savings already held cut the deposit, and still reaches the goal", () => {
    const i = 0.06;
    const without = savingsPlan(1_000_000_000, i, 30, 55);
    const plan = savingsPlan(1_000_000_000, i, 30, 55, 100_000_000);
    expect(plan.monthlyDeposit).toBeLessThan(without.monthlyDeposit);
    expect(plan.initialGrown).toBeCloseTo(100_000_000 * (1 + i) ** 25, 0);
    expect(plan.balances[0].balance).toBeCloseTo(100_000_000, 4);
    expect(plan.balances.at(-1)?.balance).toBeCloseTo(1_000_000_000, 2);
  });

  it("with growth, raises the deposit once a year and still reaches the goal", () => {
    const i = 0.06;
    const g = 0.05;
    const flat = savingsPlan(1_000_000_000, i, 35, 58);
    const plan = savingsPlan(1_000_000_000, i, 35, 58, 0, g);
    // A smaller start, a bigger end, and the same goal.
    expect(plan.monthlyDeposit).toBeLessThan(flat.monthlyDeposit);
    expect(plan.deposits.at(-1)?.monthly).toBeGreaterThan(flat.monthlyDeposit);
    expect(plan.deposits[1].monthly / plan.deposits[0].monthly).toBeCloseTo(1 + g, 10);
    expect(plan.deposits).toHaveLength(23);
    // Month by month: deposit at the start of the month, then a month of interest.
    const j = (1 + i) ** (1 / 12) - 1;
    let balance = 0;
    for (let m = 0; m < 23 * 12; m++) balance = (balance + plan.monthlyDeposit * (1 + g) ** Math.floor(m / 12)) * (1 + j);
    expect(balance).toBeCloseTo(1_000_000_000, 2);
    expect(plan.balances.at(-1)?.balance).toBeCloseTo(1_000_000_000, 2);
    expect(plan.totalDeposits).toBeCloseTo(plan.deposits.reduce((s, d) => s + d.monthly * 12, 0), 4);
  });

  it("without growth, matches the flat deposit formula", () => {
    const plan = savingsPlan(800_000_000, 0.05, 40, 60, 50_000_000);
    const j = 1.05 ** (1 / 12) - 1;
    const months = 240;
    const fv = (((1 + j) ** months - 1) / j) * (1 + j);
    expect(plan.monthlyDeposit).toBeCloseTo((800_000_000 - 50_000_000 * (1 + j) ** months) / fv, 4);
    expect(plan.deposits.every((d) => d.monthly === plan.monthlyDeposit)).toBe(true);
  });

  it("needs no deposit when the savings already reach the goal", () => {
    const plan = savingsPlan(100_000_000, 0.06, 30, 55, 500_000_000);
    expect(plan.monthlyDeposit).toBe(0);
    expect(plan.balances.at(-1)?.balance).toBeGreaterThan(100_000_000);
  });
});
