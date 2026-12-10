import type { Sex } from "@/engine/mortality";
import type { ValuationInput } from "@/engine/valuation";

/** Who is asking: a member of an employer's pension fund, or someone saving on their own. */
export type Situation = "employee" | "saver";
export type PresetId = "careful" | "moderate" | "optimistic";
/** How a saver states the goal: a monthly pension, or a total to have at retirement. */
export type TargetMode = "monthly" | "total";

/** What the form edits, in the terms a layperson uses: monthly amounts, ages, percent. */
export interface Params {
  /** Optional first name, only to address the visitor. */
  name: string;
  situation: Situation;
  sex: Sex;
  currentAge: number;
  retirementAge: number;
  /** Employee only: age at joining the employer's pension plan. */
  joinAge: number;
  monthlySalary: number;
  /** Employee only: the plan's accrual rate, % of final salary per year of service. */
  accrualPct: number;
  /** Saver only: whether the goal below is targetMonthly or targetTotal. */
  targetMode: TargetMode;
  /** Saver only: the pension wanted per month, in today's money. */
  targetMonthly: number;
  /** Saver only: the balance wanted at retirement, in rupiah of that time (what the account will show). */
  targetTotal: number;
  /** Savings for retirement already held today, outside any work pension; 0 if none. */
  currentSavings: number;
  /** The preset the rates came from; null once the user moves a rate by hand. */
  preset: PresetId | null;
  interestPct: number;
  salaryIncreasePct: number;
}

/** Rates per preset. Labels and descriptions live in the i18n dictionaries. */
export const PRESETS: Record<PresetId, { interestPct: number; salaryIncreasePct: number }> = {
  careful: { interestPct: 4, salaryIncreasePct: 6 },
  moderate: { interestPct: 6, salaryIncreasePct: 5 },
  optimistic: { interestPct: 8, salaryIncreasePct: 4 },
};

export const DEFAULT_PARAMS: Params = {
  name: "",
  situation: "employee",
  sex: "L",
  currentAge: 35,
  retirementAge: 58,
  joinAge: 28,
  monthlySalary: 8_000_000,
  accrualPct: 2.5,
  targetMode: "monthly",
  targetMonthly: 5_000_000,
  targetTotal: 2_000_000_000,
  currentSavings: 0,
  preset: "moderate",
  interestPct: PRESETS.moderate.interestPct,
  salaryIncreasePct: PRESETS.moderate.salaryIncreasePct,
};

/** Keys a save from an older version may lack; they take the default instead of voiding the save. */
const OPTIONAL_KEYS: (keyof Params)[] = ["name", "targetMode", "targetTotal", "currentSavings"];

export const LIMITS = {
  currentAge: { min: 18, max: 69 },
  // Any age after today's; the minimum here is only the youngest possible "next year".
  retirementAge: { min: 19, max: 99 },
  joinAge: { min: 18, max: 69 },
  money: { min: 100_000 },
  rate: { min: 0, max: 15, step: 0.1 },
  accrual: { min: 0.5, max: 5, step: 0.1 },
} as const;

/** Percent inputs go through a string, as danapensiun did with Decimal(str(x)), so 4.1% is exactly 0.041. */
function pct(value: number) {
  return Number((value / 100).toPrecision(12));
}

export function toValuationInput(p: Params): ValuationInput {
  const saver = p.situation === "saver";
  // A saver starts today, so the plan runs from the current age.
  const entryAge = saver ? p.currentAge : p.joinAge;
  // Someone who plans to join later is valued at the join age, with today's salary grown to then:
  // nothing is owed or paid before it, and the engine stays the validated one (entry <= valuation).
  const valuationAge = Math.max(p.currentAge, entryAge);
  const salaryIncrease = pct(p.salaryIncreasePct);
  return {
    sex: p.sex,
    entryAge,
    valuationAge,
    retirementAge: p.retirementAge,
    salary: p.monthlySalary * 12 * (1 + salaryIncrease) ** (valuationAge - p.currentAge),
    interestRate: pct(p.interestPct),
    salaryIncrease,
    accrualRate: pct(p.accrualPct),
    targetBenefit: saver ? p.targetMonthly * 12 : null,
  };
}

/**
 * The questionnaire's working copy. Personal answers start empty (null) so nothing is
 * shown until the visitor has given their own; only the technical knobs have defaults.
 */
export interface Draft {
  name: string;
  situation: Situation | null;
  sex: Sex | null;
  currentAge: number | null;
  retirementAge: number | null;
  joinAge: number | null;
  monthlySalary: number | null;
  accrualPct: number;
  targetMode: TargetMode;
  targetMonthly: number | null;
  targetTotal: number | null;
  /** The yes or no asked first; the amount is only asked after a yes. */
  hasSavings: boolean | null;
  currentSavings: number | null;
  preset: PresetId | null;
  interestPct: number;
  salaryIncreasePct: number;
}

export const EMPTY_DRAFT: Draft = {
  name: "",
  situation: null,
  sex: null,
  currentAge: null,
  retirementAge: null,
  joinAge: null,
  monthlySalary: null,
  accrualPct: DEFAULT_PARAMS.accrualPct,
  targetMode: "monthly",
  targetMonthly: null,
  targetTotal: null,
  hasSavings: null,
  currentSavings: null,
  preset: DEFAULT_PARAMS.preset,
  interestPct: DEFAULT_PARAMS.interestPct,
  salaryIncreasePct: DEFAULT_PARAMS.salaryIncreasePct,
};

export function draftFromParams(p: Params): Draft {
  // A join at today's age is the default, kept unset so it follows a changed current age.
  return { ...p, joinAge: p.joinAge === p.currentAge ? null : p.joinAge, hasSavings: p.currentSavings > 0 };
}

/** A finished draft as Params, or null while a needed answer is missing. */
export function draftToParams(d: Draft): Params | null {
  const saver = d.situation === "saver";
  const { situation, sex, currentAge, retirementAge, monthlySalary } = d;
  if (!situation || !sex || currentAge === null || retirementAge === null || monthlySalary === null) return null;
  // Not asked unless it differs: the plan is counted from today.
  const joinAge = saver ? currentAge : (d.joinAge ?? currentAge);
  // A saver needs the goal in the chosen form; the other form keeps its default.
  const needs = saver ? d.targetMode : null;
  if (needs === "monthly" && d.targetMonthly === null) return null;
  if (needs === "total" && d.targetTotal === null) return null;
  const { hasSavings, ...answers } = d;
  return {
    ...answers,
    situation,
    sex,
    currentAge,
    retirementAge,
    joinAge,
    monthlySalary,
    targetMonthly: d.targetMonthly ?? DEFAULT_PARAMS.targetMonthly,
    targetTotal: d.targetTotal ?? DEFAULT_PARAMS.targetTotal,
    currentSavings: hasSavings ? (d.currentSavings ?? 0) : 0,
  };
}

const STORAGE_KEY = "pensiunin:params:v1";

/** The answers of the last finished questionnaire, or null if there are none. */
export function loadParams(): Params | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    if (saved && typeof saved === "object") {
      const merged = { ...DEFAULT_PARAMS };
      for (const key of Object.keys(DEFAULT_PARAMS) as (keyof Params)[]) {
        const value = saved[key];
        if (value === undefined) {
          if (OPTIONAL_KEYS.includes(key)) continue;
          return null;
        }
        if (typeof value === typeof DEFAULT_PARAMS[key] || key === "preset") {
          (merged as Record<string, unknown>)[key] = value;
        }
      }
      // A value from an older or hand-edited save would crash the engine.
      if (merged.sex !== "L" && merged.sex !== "P") return null;
      if (merged.situation !== "employee" && merged.situation !== "saver") return null;
      if (merged.targetMode !== "monthly" && merged.targetMode !== "total") return null;
      return merged;
    }
  } catch {
    // Unreadable storage: treat as a first visit.
  }
  return null;
}

export function saveParams(params: Params) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(params));
  } catch {
    // Private mode or full storage: the app still works, it just won't remember.
  }
}

export function clearParams() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing stored to clear.
  }
}

const DRAFT_KEY = "pensiunin:draft:v1";

/**
 * The questionnaire in progress, per browser tab (sessionStorage), so a refresh mid-way keeps the
 * answers. Finished answers go to localStorage through saveParams instead.
 */
export function loadDraft(): Draft | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null");
    if (!saved || typeof saved !== "object") return null;
    const draft = { ...EMPTY_DRAFT };
    for (const key of Object.keys(EMPTY_DRAFT) as (keyof Draft)[]) {
      const value = saved[key];
      const fallback = EMPTY_DRAFT[key];
      const fits = value === null ? fallback === null || key === "preset" : typeof value === typeof (fallback ?? value);
      if (value !== undefined && fits) (draft as Record<string, unknown>)[key] = value;
    }
    return draft;
  } catch {
    return null;
  }
}

export function saveDraft(draft: Draft) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Storage unavailable: a refresh will start the questions over, nothing else breaks.
  }
}

export function clearDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    // Nothing stored to clear.
  }
}
