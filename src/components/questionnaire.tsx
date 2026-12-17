import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AgeStepper, ChoiceCard, FieldError, MoneyField, RateField } from "@/components/form-fields";
import { InfoTip } from "@/components/info-tip";
import { useI18n } from "@/i18n/context";
import { formatInteger, formatNumber, formatRupiahApprox, formatRupiahRound } from "@/lib/format";
import { LIMITS, draftToParams, type Draft } from "@/lib/params";
import { monthlyAnnuityCertain, payoutAge, toToday } from "@/lib/plan";
import { cn } from "@/lib/utils";

type StepId = "name" | "situation" | "about" | "retire" | "salary" | "savings" | "benefit" | "target";

/** The questions to ask. Both paths share the first six; only the last differs: a goal or the plan's formula. */
function stepsFor(draft: Draft): StepId[] {
  const saver = draft.situation === "saver";
  return [
    "name",
    "situation",
    "about",
    "retire",
    "salary",
    "savings",
    saver ? "target" : "benefit",
  ];
}

const RETIRE_CHOICES = [55, 56, 58, 60];
const LIFESTYLES = [
  { id: "simple", share: 50 },
  { id: "comfortable", share: 70 },
  { id: "same", share: 100 },
] as const;
const DEFAULT_ACCRUAL = 2.5;
/** Retirement can be any age after today's. */
const youngestRetirement = (d: Draft) => (d.currentAge === null ? LIMITS.retirementAge.min : d.currentAge + 1);

const targetFor = (salary: number, share: number) => Math.round((salary * share) / 100 / 100_000) * 100_000;

interface Props {
  draft: Draft;
  step: number;
  onChange: (draft: Draft) => void;
  onStep: (step: number) => void;
  onFinish: () => void;
  onExit: () => void;
}

export function Questionnaire({ draft, step, onChange, onStep, onFinish, onExit }: Props) {
  const { t } = useI18n();
  const q = t.quiz;
  const steps = stepsFor(draft);
  const id = steps[Math.min(step, steps.length - 1)];
  const last = step >= steps.length - 1;
  // Errors show only after a Next press on this question, never while typing a first answer.
  const [errorFor, setErrorFor] = useState<StepId | null>(null);
  const showError = errorFor === id;
  const bodyRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => onChange({ ...draft, [key]: value });

  // Each new question gets the focus, so keyboard and screen-reader users start in the right place.
  useEffect(() => {
    const input = bodyRef.current?.querySelector<HTMLInputElement>("input[type=text], input:not([type])");
    if (input && window.matchMedia("(pointer: fine)").matches) input.focus();
    else headingRef.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [id]);

  const error = stepError(id, draft, t);
  const minRetire = youngestRetirement(draft);
  // When changing earlier answers, everything may already be complete: then the result is one click away.
  const complete = steps.every((s) => stepError(s, draft, t) === null) && draftToParams(draft) !== null;

  function next() {
    if (error) {
      setErrorFor(id);
      return;
    }
    if (last) onFinish();
    else onStep(step + 1);
  }

  const err = (forField: boolean) => showError && forField;

  // Desktop gets a second column with the answers so far, so the wide screen isn't one narrow strip.
  // Both columns keep their own width and are centred together, so the pair sits in the middle.
  // On desktop the block sits by one fixed offset sized for the tallest question (38rem), so every
  // question starts at the same height instead of jumping as their heights change. It takes 35% of the
  // spare height, not half: a little above centre reads better and leaves room for a question to grow.
  // The 57px is the header: h-14 plus its 1px border; leaving the border out made the page scroll by 1px.
  return (
    <div className="mx-auto grid max-w-6xl 2xl:max-w-[88rem] gap-12 px-5 lg:grid-cols-[minmax(0,42rem)_22rem] lg:justify-center lg:pt-[max(0px,calc((100svh-57px-38rem)*0.35))] xl:gap-20">
    <div className="mx-auto flex min-h-[calc(100svh-57px)] w-full max-w-xl flex-col pt-4 pb-28 sm:pt-8 lg:mx-0 lg:min-h-0 lg:max-w-none lg:pb-16">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="-ml-1.5 size-11 rounded-full" aria-label={q.exit} onClick={onExit}>
          <X aria-hidden />
        </Button>
        <div
          className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={step + 1}
          aria-label={q.progress(step + 1, steps.length)}
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
        <span className="w-14 text-right text-xs font-medium text-muted-foreground tabular-nums">
          {q.progress(step + 1, steps.length)}
        </span>
      </div>

      <form
        className="flex flex-1 flex-col"
        noValidate
        onKeyDown={(e) => {
          // Enter moves on from anywhere in the question except a button, which Enter presses instead.
          const target = e.target as HTMLElement;
          if (e.key === "Enter" && target.tagName !== "BUTTON" && target.tagName !== "INPUT") {
            e.preventDefault();
            next();
          }
        }}
        onSubmit={(e) => {
          e.preventDefault();
          next();
        }}
      >
        <div key={id} ref={bodyRef} className="flex flex-col gap-6 pt-10 animate-in fade-in slide-in-from-right-6 duration-300">
          <header className="flex flex-col gap-2">
            <h1 ref={headingRef} tabIndex={-1} className="text-2xl leading-tight font-bold tracking-tight text-balance outline-none sm:text-3xl">
              {id === "situation" ? q.situation.title(draft.name.trim()) : (q[id] as { title: string }).title}
            </h1>
            {"help" in q[id] && <p className="text-pretty text-muted-foreground">{(q[id] as { help: string }).help}</p>}
            {(id === "salary" || id === "savings") && (
              <p className="text-pretty text-muted-foreground">
                {draft.situation === "saver" ? q[id].helpSaver : q[id].helpEmployee}
              </p>
            )}
          </header>

          {id === "name" && (
            <div className="flex flex-col gap-2">
              <label htmlFor="q-name" className="sr-only">
                {q.name.label}
              </label>
              <Input
                id="q-name"
                autoComplete="given-name"
                maxLength={30}
                placeholder={q.name.placeholder}
                className="h-12 text-lg md:text-lg"
                value={draft.name}
                onChange={(e) => set("name", e.target.value)}
              />
            </div>
          )}

          {id === "situation" && (
            <div className="flex flex-col gap-3" role="radiogroup" aria-label={q.situation.title("")}>
              {(["employee", "saver"] as const).map((s) => (
                <ChoiceCard
                  key={s}
                  emoji={s === "employee" ? "office" : "piggy"}
                  title={q.situation[s].title}
                  text={q.situation[s].text}
                  selected={draft.situation === s}
                  onSelect={() => {
                    onChange({ ...draft, situation: s });
                    // One tap is the whole answer here, so move on by itself.
                    window.setTimeout(() => onStep(step + 1), 220);
                  }}
                />
              ))}
              <p className="text-sm text-muted-foreground">{q.situation.unsure}</p>
              <FieldError>{err(!draft.situation) && q.errors.required}</FieldError>
            </div>
          )}

          {id === "about" && (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-1">
                  <p className="text-sm font-medium">{q.about.sex}</p>
                  <InfoTip label={q.about.sex} bare>
                    {q.about.sexWhyText}
                  </InfoTip>
                </div>
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label={q.about.sex}>
                  {(["L", "P"] as const).map((sex) => (
                    <ChoiceCard
                      key={sex}
                      emoji={sex === "L" ? "man" : "woman"}
                      title={t.sex[sex]}
                      selected={draft.sex === sex}
                      onSelect={() => set("sex", sex)}
                    />
                  ))}
                </div>
                <FieldError>{err(!draft.sex) && q.errors.required}</FieldError>
              </div>
              <div className="flex flex-col gap-2">
                <AgeStepper
                  label={q.about.age}
                  value={draft.currentAge}
                  start={30}
                  {...LIMITS.currentAge}
                  invalid={err(!!error && !!draft.sex)}
                  onChange={(v) => set("currentAge", v)}
                />
                <FieldError>{err(!!draft.sex) && error}</FieldError>
              </div>
            </div>
          )}

          {id === "retire" && (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-4 gap-2">
                {RETIRE_CHOICES.map((age) => (
                  <button
                    key={age}
                    type="button"
                    aria-pressed={draft.retirementAge === age}
                    disabled={age < minRetire}
                    onClick={() => set("retirementAge", age)}
                    className={cn(
                      "h-14 rounded-xl border bg-card text-lg font-semibold tabular-nums transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-40",
                      draft.retirementAge === age && "border-primary bg-brand-soft text-primary ring-1 ring-primary",
                    )}
                  >
                    {age}
                  </button>
                ))}
              </div>
              <AgeStepper
                label={q.retire.label}
                value={draft.retirementAge}
                start={Math.max(58, minRetire)}
                min={minRetire}
                max={LIMITS.retirementAge.max}
                invalid={err(!!error)}
                onChange={(v) => set("retirementAge", v)}
              />
              <FieldError>{showError && error}</FieldError>
              {!error && draft.retirementAge !== null && draft.currentAge !== null && (
                <Note>
                  {q.retire.yearsLeft(draft.retirementAge - draft.currentAge)}
                  {draft.situation === "employee" &&
                    ` ${q.retire.service(draft.retirementAge - (draft.joinAge ?? draft.currentAge))}`}
                </Note>
              )}
            </div>
          )}

          {id === "salary" && (
            <div className="flex flex-col gap-3">
              <MoneyField
                label={q.salary.label}
                value={draft.monthlySalary}
                invalid={err(!!error)}
                onChange={(v) => set("monthlySalary", v)}
              />
              <FieldError>{showError && error}</FieldError>
            </div>
          )}

          {id === "savings" && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-3" role="radiogroup" aria-label={q.savings.title}>
                <ChoiceCard
                  emoji="question"
                  title={q.savings.no.title}
                  text={q.savings.no.text}
                  selected={draft.hasSavings === false}
                  onSelect={() => {
                    onChange({ ...draft, hasSavings: false });
                    // Nothing more to ask after a no, so move on by itself.
                    window.setTimeout(() => onStep(step + 1), 220);
                  }}
                />
                <ChoiceCard
                  emoji="piggy"
                  title={q.savings.yes.title}
                  text={q.savings.yes.text}
                  selected={draft.hasSavings === true}
                  onSelect={() => set("hasSavings", true)}
                />
              </div>
              {draft.hasSavings && (
                <div className="pt-3 animate-in fade-in slide-in-from-top-2">
                  <MoneyField
                    label={q.savings.label}
                    autoFocus={draft.currentSavings === null}
                    value={draft.currentSavings}
                    invalid={err(!!error)}
                    onChange={(v) => set("currentSavings", v)}
                  />
                </div>
              )}
              <FieldError>{showError && error}</FieldError>
            </div>
          )}

          {id === "benefit" && (
            <>
              <BenefitStep draft={draft} onChange={onChange} />
              <FieldError>{showError && error}</FieldError>
            </>
          )}

          {id === "target" && (
            <div className="flex flex-col gap-3">
              {/* Radio dots and "choose one": a tab-like switch read as two forms that both need filling. */}
              <p className="text-sm font-medium">{q.target.modeLabel}</p>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={q.target.modeLabel}>
                {(["monthly", "total"] as const).map((mode) => {
                  const selected = draft.targetMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => set("targetMode", mode)}
                      className={cn(
                        "flex min-h-12 items-center gap-2.5 rounded-2xl border bg-card px-3 py-2.5 text-left text-sm font-semibold transition-colors outline-none hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50",
                        selected && "border-primary bg-brand-soft/60 ring-1 ring-primary",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn("size-4 shrink-0 rounded-full border-2 border-input", selected && "border-[5px] border-primary")}
                      />
                      {q.target.modes[mode]}
                    </button>
                  );
                })}
              </div>
              {draft.targetMode === "monthly" ? (
                <>
                  {/* Three small tiles in a row: tall illustrated cards pushed the amount field and Next off screen. */}
                  <div className="grid gap-2 pt-2 sm:grid-cols-3" role="radiogroup" aria-label={q.target.title}>
                    {LIFESTYLES.map((style) => {
                      const amount = targetFor(draft.monthlySalary ?? 0, style.share);
                      const selected = draft.targetMonthly === amount;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => set("targetMonthly", amount)}
                          className={cn(
                            "flex flex-col gap-0.5 rounded-2xl border bg-card px-4 py-3 text-left transition-colors outline-none hover:border-primary/40 hover:bg-muted/40 focus-visible:ring-3 focus-visible:ring-ring/50",
                            selected && "border-primary bg-brand-soft/60 ring-1 ring-primary hover:bg-brand-soft/60",
                          )}
                        >
                          <span className="text-sm font-semibold">{q.target.options[style.id]}</span>
                          <span className="font-bold tabular-nums">{formatRupiahRound(amount)}</span>
                          <span className="text-xs text-muted-foreground">{q.target.share(style.share)}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="pt-3">
                    <MoneyField
                      label={q.target.custom}
                      value={draft.targetMonthly}
                      invalid={err(!!error)}
                      onChange={(v) => set("targetMonthly", v)}
                    />
                  </div>
                  <FieldError>{showError && error}</FieldError>
                  <p className="text-sm text-muted-foreground">{q.target.todayNote}</p>
                </>
              ) : (
                <div className="flex flex-col gap-3 pt-2">
                  <MoneyField
                    label={q.target.totalLabel}
                    value={draft.targetTotal}
                    invalid={err(!!error)}
                    onChange={(v) => set("targetTotal", v)}
                  />
                  <FieldError>{showError && error}</FieldError>
                  {!error && <TotalNote draft={draft} />}
                </div>
              )}
            </div>
          )}

        </div>

        {complete && !last && (
          <Button type="button" variant="link" className="mt-6 self-start px-0 lg:hidden" onClick={onFinish}>
            {q.jumpToResult}
            <ArrowRight aria-hidden />
          </Button>
        )}

        {/* Fixed to the bottom on a phone, where the thumb is; inline on larger screens. */}
        <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/90 px-5 py-3 backdrop-blur sm:static sm:mt-10 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <div className="mx-auto flex max-w-xl items-center gap-3 lg:max-w-none">
            {step > 0 && (
              <Button type="button" variant="ghost" size="lg" className="h-12 rounded-full px-4" onClick={() => onStep(step - 1)}>
                <ArrowLeft aria-hidden />
                {q.back}
              </Button>
            )}
            <Button type="submit" size="lg" className="ml-auto h-12 flex-1 rounded-full text-base font-semibold sm:flex-none sm:px-10">
              {id === "name" && !draft.name.trim()
                ? q.skip
                : last
                  ? q.finish
                  : q.next}
              <ArrowRight aria-hidden />
            </Button>
          </div>
        </div>
      </form>
    </div>
      <AnswerSummary draft={draft} steps={steps} current={step} onJump={onStep} onFinish={complete ? onFinish : null} />
    </div>
  );
}

/** Desktop only: what has been answered so far, each row a shortcut back to its question. */
function AnswerSummary(props: {
  draft: Draft;
  steps: StepId[];
  current: number;
  onJump: (step: number) => void;
  onFinish: (() => void) | null;
}) {
  const { t } = useI18n();
  const sm = t.quiz.summary;
  const d = props.draft;
  const rp = (v: number | null) => (v === null ? null : formatRupiahRound(v));
  const value = (id: StepId): string | null => {
    switch (id) {
      case "name":
        return d.name.trim() || null;
      case "situation":
        return d.situation ? sm[d.situation] : null;
      case "about":
        return d.sex && d.currentAge !== null ? `${t.sex[d.sex]}, ${sm.ageValue(d.currentAge)}` : null;
      case "retire":
        return d.retirementAge === null ? null : sm.ageValue(d.retirementAge);
      case "salary":
        return rp(d.monthlySalary);
      case "savings":
        if (d.hasSavings === false) return t.quiz.savings.none;
        return d.hasSavings ? rp(d.currentSavings) : null;
      case "benefit":
      {
        // Shown as what the formula pays, so it reads as a goal like the saver's.
        if (d.retirementAge === null || d.currentAge === null) return null;
        const years = d.retirementAge - (d.joinAge ?? d.currentAge);
        return sm.ofLastSalary(`${formatNumber(d.accrualPct * years, 0)}%`);
      }
      case "target": {
        const v = d.targetMode === "total" ? d.targetTotal : d.targetMonthly;
        if (v === null) return null;
        return d.targetMode === "total" ? sm.total(formatRupiahRound(v)) : sm.perMonth(formatRupiahRound(v));
      }
    }
  };
  return (
    <aside className="hidden pt-8 lg:block">
      <div className="surface-glow top-line sticky top-24 flex flex-col gap-4 rounded-3xl border p-6">
        <div className="flex flex-col gap-1">
          <h2 className="font-semibold">{sm.title}</h2>
          <p className="text-sm text-muted-foreground">{sm.text}</p>
        </div>
        <ol className="flex flex-col">
          {props.steps.map((id, idx) => {
            const v = value(id);
            const reached = idx <= props.current || v !== null;
            const active = idx === props.current;
            return (
              <li key={id}>
                <button
                  type="button"
                  disabled={!reached}
                  onClick={() => props.onJump(idx)}
                  aria-current={active ? "step" : undefined}
                  className={cn(
                    "-mx-3 flex w-[calc(100%+1.5rem)] items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 enabled:hover:bg-muted/60 disabled:opacity-50",
                    active && "bg-brand-soft",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums",
                      v !== null && !active && "border-primary bg-primary text-primary-foreground",
                      active && "border-primary text-primary",
                    )}
                  >
                    {idx + 1}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="text-xs text-muted-foreground">{sm.labels[id]}</span>
                    <span className={cn("truncate text-sm font-medium", v === null && "font-normal text-muted-foreground")}>
                      {v ??
                        (id === "name" && idx < props.current
                            ? sm.skipped
                            : sm.empty)}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        {props.onFinish && (
          <Button className="h-11 rounded-full font-semibold" onClick={props.onFinish}>
            {t.quiz.jumpToResult}
            <ArrowRight aria-hidden />
          </Button>
        )}
      </div>
    </aside>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl bg-brand-soft px-4 py-3 text-sm font-medium text-primary">{children}</p>;
}

/** What a total goal buys, so the number means something: a monthly amount in today's money, to PAYOUT_AGE. */
function TotalNote({ draft }: { draft: Draft }) {
  const { t } = useI18n();
  const { targetTotal, currentAge, retirementAge } = draft;
  if (targetTotal === null || currentAge === null || retirementAge === null) return null;
  const until = payoutAge(retirementAge);
  const factor = monthlyAnnuityCertain(draft.interestPct / 100, (until - retirementAge) * 12);
  const monthly = toToday(targetTotal / factor, retirementAge - currentAge);
  return <Note>{t.quiz.target.totalNote({ monthly: formatRupiahApprox(monthly), age: until })}</Note>;
}

function BenefitStep({ draft, onChange }: { draft: Draft; onChange: (draft: Draft) => void }) {
  const { t } = useI18n();
  const b = t.quiz.benefit;
  const [knows, setKnows] = useState(draft.accrualPct !== DEFAULT_ACCRUAL);
  const age = draft.currentAge ?? LIMITS.joinAge.min;
  const joined = draft.joinAge === null ? 0 : Math.max(0, age - draft.joinAge);
  const [earlier, setEarlier] = useState(joined > 0);
  const years = (draft.retirementAge ?? 0) - (draft.joinAge ?? age);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3" role="radiogroup" aria-label={b.title}>
        <ChoiceCard
          emoji="question"
          title={b.unknown.title}
          text={b.unknown.text}
          selected={!knows}
          onSelect={() => {
            setKnows(false);
            onChange({ ...draft, accrualPct: DEFAULT_ACCRUAL });
          }}
        />
        <ChoiceCard emoji="document" title={b.known.title} text={b.known.text} selected={knows} onSelect={() => setKnows(true)} />
      </div>
      {knows && (
        <div className="pt-3 animate-in fade-in slide-in-from-top-2">
          <RateField
            label={b.label}
            value={draft.accrualPct}
            {...LIMITS.accrual}
            onChange={(v) => onChange({ ...draft, accrualPct: v })}
          />
        </div>
      )}
      {/* The plan is counted from today; only someone already in it needs this. */}
      {earlier ? (
        <div className="pt-2 animate-in fade-in slide-in-from-top-2">
          <AgeStepper
            label={t.quiz.join.label}
            value={draft.joinAge === null ? 0 : joined}
            start={0}
            min={0}
            max={Math.max(0, age - LIMITS.joinAge.min)}
            onChange={(v) => onChange({ ...draft, joinAge: v ? age - v : null })}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setEarlier(true)}
          className="flex min-h-11 items-center self-start rounded-lg text-sm font-medium text-primary outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t.quiz.join.link}
        </button>
      )}
      <Note>
        {b.example({
          rate: `${formatNumber(draft.accrualPct, 1)}%`,
          years,
          share: `${formatNumber(draft.accrualPct * years, 0)}%`,
        })}
      </Note>
    </div>
  );
}

type Dict = ReturnType<typeof useI18n>["t"];

/** What still stops this question from being answered, in words for the visitor; null when it's fine. */
function stepError(id: StepId, d: Draft, t: Dict): string | null {
  const e = t.quiz.errors;
  const age = (v: number | null, lim: { min: number; max: number }) =>
    v === null ? e.required : v < lim.min || v > lim.max ? e.age(lim.min, lim.max) : null;
  const money = (v: number | null) =>
    v === null ? e.required : v < LIMITS.money.min ? e.money(formatInteger(LIMITS.money.min)) : null;
  switch (id) {
    case "situation":
      return d.situation ? null : e.required;
    case "about":
      return d.sex ? age(d.currentAge, LIMITS.currentAge) : e.required;
    case "retire": {
      const msg = age(d.retirementAge, { min: youngestRetirement(d), max: LIMITS.retirementAge.max });
      if (msg) return msg;
      if (d.currentAge !== null && d.retirementAge! <= d.currentAge) return t.errors.valuationNotBeforeRetirement;
      // Reached when going back to change the retirement age after a (possibly later) join age was given.
      return d.situation === "employee" && d.joinAge !== null && d.retirementAge! <= d.joinAge
        ? t.errors.retirementNotAfterEntry
        : null;
    }
    case "benefit":
      // More years typed than there have been since the youngest age to join.
      return d.joinAge !== null && d.joinAge < LIMITS.joinAge.min
        ? e.joinedYears(Math.max(0, (d.currentAge ?? 0) - LIMITS.joinAge.min))
        : null;
    case "salary":
      return money(d.monthlySalary);
    case "savings":
      if (d.hasSavings === null) return e.required;
      return d.hasSavings ? money(d.currentSavings) : null;
    case "target":
      return money(d.targetMode === "total" ? d.targetTotal : d.targetMonthly);
    default:
      return null;
  }
}
