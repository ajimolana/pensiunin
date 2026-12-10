import { savingsPlan, type SavingsPlan } from "@/engine/savings";
import { validate, valuate, type ValuationResult } from "@/engine/valuation";
import { toValuationInput, type Params } from "@/lib/params";

/** Price rise per year for today's-money figures; Bank Indonesia's target band is 2.5% ± 1%. */
export const INFLATION = 0.03;

/**
 * A saver's money is planned to last to this age. Without a pool, planning to the average lifetime
 * leaves about half of people out of money; 95 is past what most people reach (TMI 2023).
 */
export const PAYOUT_AGE = 95;

/** PAYOUT_AGE, pushed out for a very late retirement so the money still has ten years to be drawn. */
export const payoutAge = (retirementAge: number) => Math.max(PAYOUT_AGE, retirementAge + 10);

/** Today's value of an amount paid `years` from now. */
export const toToday = (amount: number, years: number) => amount / (1 + INFLATION) ** years;

/** Value at the first payment of Rp1 paid at the start of every month for `months` months, at yearly rate i. */
export function monthlyAnnuityCertain(interestRate: number, months: number) {
  const j = (1 + interestRate) ** (1 / 12) - 1;
  return j === 0 ? months : ((1 - (1 + j) ** -months) / j) * (1 + j);
}

/**
 * What an employee's own savings add per month, in retirement-year rupiah: grown at the investment
 * return, then drawn until PAYOUT_AGE like a saver's, since no pool pays them for life.
 */
export function savingsPension(params: Params) {
  const input = toValuationInput(params);
  const { interestRate: i, retirementAge: r } = input;
  const grown = params.currentSavings * (1 + i) ** (r - params.currentAge);
  return grown / monthlyAnnuityCertain(i, (payoutAge(r) - r) * 12);
}

export interface Plan {
  result: ValuationResult;
  savings: SavingsPlan;
}

/**
 * Everything the result page shows, from the answers.
 *
 * Employee: the actuarial valuation as validated against danapensiun, unchanged.
 *
 * Saver: no pool pays for a long life, so the money is sized to pay the pension every month until
 * PAYOUT_AGE (an annuity certain), not for life. A monthly goal is in today's money and grows with
 * prices to retirement; a total goal is the balance at retirement as is. The result's lumpSum and
 * retirementAnnuity (an annual factor, so benefit × factor = lumpSum) are replaced to match; its
 * actuarial fields (rows, now, PVFB) are not used for savers.
 */
export function computePlan(params: Params): Plan | null {
  const input = toValuationInput(params);
  if (validate(input).length > 0) return null;
  const { interestRate: i, valuationAge: x, retirementAge: r } = input;

  if (params.situation === "employee") {
    const result = valuate(input);
    return { result, savings: savingsPlan(result.lumpSum, i, x, r) };
  }

  const factor = monthlyAnnuityCertain(i, (payoutAge(r) - r) * 12);
  const monthly =
    params.targetMode === "total" ? params.targetTotal / factor : params.targetMonthly * (1 + INFLATION) ** (r - x);
  const base = valuate({ ...input, targetBenefit: monthly * 12 });
  const lumpSum = monthly * factor;
  const result: ValuationResult = { ...base, lumpSum, retirementAnnuity: factor / 12 };
  // The deposit rises each year with the salary, so it stays the same share of pay.
  return { result, savings: savingsPlan(lumpSum, i, x, r, params.currentSavings, input.salaryIncrease) };
}
