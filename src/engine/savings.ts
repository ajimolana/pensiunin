export interface SavingsPlan {
  /** Deposit at the start of every month in the first year; each later year's is `depositGrowth` higher. */
  monthlyDeposit: number;
  /** Yearly rise of the monthly deposit: a saver's salary increase, or 0 for a flat deposit. */
  depositGrowth: number;
  /** The monthly deposit in each year, from today's age to the last year before retirement. */
  deposits: { age: number; monthly: number }[];
  /** Sum of all deposits, without interest. */
  totalDeposits: number;
  /** What the savings held today grow to by retirement. */
  initialGrown: number;
  /** Balance at the start of each age from today to retirement (the last entry is at retirement). */
  balances: { age: number; balance: number }[];
}

/**
 * A personal savings plan: deposits at the start of each month, earning the yearly rate i compounded
 * monthly, that reach `goal` at retirement. With `growth`, the deposit rises once a year by that rate
 * (in step with the salary), so it stays the same share of pay instead of weighing most in the first
 * years. Savings already held (`initial`) grow at the same rate and cut the deposits; if they reach the
 * goal alone, no deposit is needed.
 *
 * Unlike the pension-fund methods, savings get no survivorship: if the saver dies, the balance goes to
 * the heirs, so only interest is credited.
 */
export function savingsPlan(
  goal: number,
  interestRate: number,
  currentAge: number,
  retirementAge: number,
  initial = 0,
  growth = 0,
): SavingsPlan {
  const years = Math.max(0, retirementAge - currentAge);
  const j = (1 + interestRate) ** (1 / 12) - 1;
  /** Value at the end of a year of 1 deposited at the start of each of its 12 months. */
  const yearFactor = j === 0 ? 12 : (((1 + j) ** 12 - 1) / j) * (1 + j);
  const yearGrowth = (1 + j) ** 12;
  const grown = (months: number) => initial * (1 + j) ** months;

  // Value at retirement of deposits that start at 1 a month and rise by `growth` each year.
  let factor = 0;
  for (let k = 0; k < years; k++) factor += (1 + growth) ** k * yearFactor * yearGrowth ** (years - 1 - k);
  const remaining = Math.max(0, goal - grown(years * 12));
  const monthlyDeposit = factor > 0 ? remaining / factor : 0;

  const deposits = Array.from({ length: years }, (_, k) => ({ age: currentAge + k, monthly: monthlyDeposit * (1 + growth) ** k }));
  const balances = [{ age: currentAge, balance: initial }];
  let saved = 0;
  for (const year of deposits) {
    saved = saved * yearGrowth + year.monthly * yearFactor;
    const age = year.age + 1;
    balances.push({ age, balance: grown((age - currentAge) * 12) + saved });
  }
  return {
    monthlyDeposit,
    depositGrowth: growth,
    deposits,
    totalDeposits: deposits.reduce((sum, year) => sum + year.monthly * 12, 0),
    initialGrown: grown(years * 12),
    balances,
  };
}
