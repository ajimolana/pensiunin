import type { SavingsPlan } from "@/engine/savings";
import type { ValuationResult } from "@/engine/valuation";
import type { Params } from "@/lib/params";

/** Average age reached by someone alive at `age`, from the TMI 2023 l_x column (complete expectation). */
export function lifeExpectancyAge(result: ValuationResult, age: number) {
  const l = result.commutation.map((row) => row.lx);
  let years = 0;
  for (let t = age + 1; t < l.length; t++) years += l[t] / l[age];
  return age + years + 0.5;
}

export interface LifetimePath {
  /** The money behind the pension at the start of each age; a saver's run-out point sits between ages. */
  points: { age: number; balance: number }[];
  /** Saver only: the age the savings run out if drawn down by hand; null for a pooled pension. */
  runsOut: number | null;
  /** The money at retirement, the top of the curve. */
  peak: number;
}

/**
 * The money from the first year of saving to old age.
 *
 * Employee: the fund per member (EAN liability) up to retirement, then the reserve per surviving
 * pensioner, B·ä_y^(12). It falls with age but never runs dry, because the pool pays for those who
 * live longest.
 *
 * Saver: the savings plan up to retirement, then the pension drawn at the start of each month while
 * the rest earns the same rate. Without a pool, the balance runs out at some age.
 */
export function lifetimePath(params: Params, result: ValuationResult, savings: SavingsPlan, endAge = Math.max(100, params.retirementAge + 12)): LifetimePath {
  const r = params.retirementAge;
  const c = result.commutation;
  const last = Math.min(endAge, c.length - 1);

  if (params.situation === "employee") {
    // Nothing is in the fund before a planned later join.
    const points: LifetimePath["points"] = [];
    for (let y = params.currentAge; y < result.input.entryAge; y++) points.push({ age: y, balance: 0 });
    for (const row of result.rows) points.push({ age: row.age, balance: Math.max(0, row.al.ean as number) });
    for (let y = r; y <= last; y++) {
      const annuity = c[y].Dx > 0 ? c[y].Nx / c[y].Dx - 11 / 24 : 0;
      points.push({ age: y, balance: Math.max(0, result.benefit * annuity) });
    }
    return { points, runsOut: null, peak: result.lumpSum };
  }

  const points = savings.balances.map((b) => ({ ...b }));
  const j = (1 + result.input.interestRate) ** (1 / 12) - 1;
  const monthly = result.monthlyBenefit;
  // Usually the lump sum; more when the savings already held overshoot it.
  const peak = points[points.length - 1].balance;
  let balance = peak;
  let runsOut: number | null = null;
  for (let y = r; y < last; y++) {
    for (let m = 0; m < 12 && runsOut === null; m++) {
      if (balance < monthly) {
        // The last, partial payment: the money lasts this fraction of a month more.
        runsOut = y + (m + balance / monthly) / 12;
        points.push({ age: runsOut, balance: 0 });
        balance = 0;
      } else {
        balance = (balance - monthly) * (1 + j);
      }
    }
    points.push({ age: y + 1, balance });
  }
  return { points, runsOut, peak };
}
