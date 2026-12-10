import { buildCommutationTable, type CommutationRow } from "./commutation";
import { TMI_2023, type Sex } from "./mortality";

export type Method = "ean" | "aan" | "puc";
export const METHODS: readonly Method[] = ["ean", "aan", "puc"];

export interface ValuationInput {
  sex: Sex;
  /** Usia masuk program (e). */
  entryAge: number;
  /** Usia valuasi (x): the participant's age today. */
  valuationAge: number;
  /** Usia pensiun (r). */
  retirementAge: number;
  /** Gaji pokok tahunan saat ini, at the valuation age (S_x), in rupiah. */
  salary: number;
  /** Suku bunga (i), as a fraction: 0.04 for 4%. */
  interestRate: number;
  /** Kenaikan gaji (s), as a fraction. */
  salaryIncrease: number;
  /** Proporsi gaji (k), as a fraction of final salary per year of service. */
  accrualRate: number;
  /** When set, the annual benefit B_r is this amount instead of k (r - e) S_{r-1}. */
  targetBenefit?: number | null;
}

/** Values for one age. AAN starts at the valuation age, so its earlier values are null. */
export interface YearRow {
  age: number;
  pvfb: number;
  nc: Record<Method, number | null>;
  al: Record<Method, number | null>;
}

export interface ValuationResult {
  input: ValuationInput;
  commutation: CommutationRow[];
  rows: YearRow[];
  /** S_{r-1}; null when a target benefit replaces the salary formula. */
  salaryBeforeRetirement: number | null;
  /** B_r: the yearly pension, paid in twelve monthly parts for life from age r. */
  benefit: number;
  /** B_r / 12. */
  monthlyBenefit: number;
  /** ä_r^(12): value at r of 1 a year paid monthly in advance for life. */
  retirementAnnuity: number;
  /** B_r ä_r^(12): the lump sum at r that is worth the lifetime pension. */
  lumpSum: number;
  /** PVFB at entry age e. */
  pvfbEntry: number;
  /** PVFB at valuation age x. */
  pvfbNow: number;
  /** ä_{x:r-x|}: temporary annuity-due from x to r. */
  annuityNow: number;
  /** Row at the valuation age. */
  now: { age: number; pvfb: number; nc: Record<Method, number>; al: Record<Method, number> };
  /** Sum of the yearly contributions still to pay, from x to r - 1, without interest. */
  futureContributions: Record<Method, number>;
  /** Commutation values used in the formulas. */
  D: { entry: number; now: number; retirement: number };
  N: { entry: number; now: number; retirement: number };
}

/** Why a set of ages cannot be valued. The UI turns each code into a message in the user's language. */
export type ValidationError = "valuationNotBeforeRetirement" | "entryAfterValuation" | "retirementNotAfterEntry";

export function validate(input: ValuationInput): ValidationError[] {
  const errors: ValidationError[] = [];
  const { entryAge: e, valuationAge: x, retirementAge: r } = input;
  if (x >= r) errors.push("valuationNotBeforeRetirement");
  if (x < e) errors.push("entryAfterValuation");
  if (r <= e) errors.push("retirementNotAfterEntry");
  return errors;
}

/**
 * Values a defined-benefit pension for one participant under EAN, AAN and PUC.
 *
 * The benefit is B_r a year, paid monthly in advance for life from age r, so
 * every present value is built on its lump-sum equivalent B_r ä_r^(12).
 * EAN and PUC are danapensiun's formulas; valuation.test.ts checks them against
 * that code's output. AAN follows the standard definition (Winklevoss).
 */
export function valuate(input: ValuationInput): ValuationResult {
  const errors = validate(input);
  if (errors.length > 0) throw new RangeError(errors.join(" "));

  const { sex, entryAge: e, valuationAge: xNow, retirementAge: r, interestRate: i } = input;
  const commutation = buildCommutationTable(TMI_2023[sex], i);
  const D = (x: number) => commutation[x]?.Dx ?? 0;
  const N = (x: number) => commutation[x]?.Nx ?? 0;
  /** ä_{x:r-x|} = (N_x - N_r) / D_x */
  const annuity = (x: number) => (D(x) > 0 ? (N(x) - N(r)) / D(x) : 0);
  /** {}^r(PVFB)_x = lump sum × D_r / D_x */
  const pvfbAt = (x: number) => (D(x) > 0 ? (lumpSum * D(r)) / D(x) : 0);

  const useTarget = input.targetBenefit != null && input.targetBenefit > 0;
  const salaryBeforeRetirement = useTarget ? null : (1 + input.salaryIncrease) ** (r - xNow - 1) * input.salary;
  const benefit = useTarget
    ? (input.targetBenefit as number)
    : input.accrualRate * (r - e) * (salaryBeforeRetirement as number);

  // Woolhouse: ä^(m) ≈ ä - (m - 1) / 2m, the usual approximation for monthly payments.
  const retirementAnnuity = N(r) / D(r) - 11 / 24;
  const lumpSum = benefit * retirementAnnuity;

  const pvfbEntry = pvfbAt(e);
  // EAN: one level contribution from e to r - 1 that funds PVFB_e.
  const ncEan = pvfbEntry / annuity(e);
  // AAN: at the valuation age the liability is the accrued (unit credit) one, and the
  // rest of PVFB is spread as a level contribution from x to r - 1.
  const accrued = (x: number) => ((x - e) / (r - e)) * pvfbAt(x);
  const ncAan = (pvfbAt(xNow) - accrued(xNow)) / annuity(xNow);

  const rows: YearRow[] = [];
  for (let x = e; x < r; x++) {
    const pvfb = pvfbAt(x);
    const a = annuity(x);
    const started = x >= xNow;
    rows.push({
      age: x,
      pvfb,
      nc: { ean: ncEan, aan: started ? ncAan : null, puc: pvfb / (r - e) },
      al: { ean: pvfb - ncEan * a, aan: started ? pvfb - ncAan * a : null, puc: accrued(x) },
    });
  }

  const nowRow = rows[xNow - e];
  const now = {
    age: xNow,
    pvfb: nowRow.pvfb,
    nc: { ean: ncEan, aan: ncAan, puc: nowRow.nc.puc as number },
    al: { ean: nowRow.al.ean as number, aan: nowRow.al.aan as number, puc: nowRow.al.puc as number },
  };
  const future = (m: Method) =>
    rows.filter((row) => row.age >= xNow).reduce((sum, row) => sum + (row.nc[m] as number), 0);

  return {
    input,
    commutation,
    rows,
    salaryBeforeRetirement,
    benefit,
    monthlyBenefit: benefit / 12,
    retirementAnnuity,
    lumpSum,
    pvfbEntry,
    pvfbNow: pvfbAt(xNow),
    annuityNow: annuity(xNow),
    now,
    futureContributions: { ean: future("ean"), aan: future("aan"), puc: future("puc") },
    D: { entry: D(e), now: D(xNow), retirement: D(r) },
    N: { entry: N(e), now: N(xNow), retirement: N(r) },
  };
}
