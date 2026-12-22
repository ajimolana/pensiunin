import { useEffect, useMemo, useState } from "react";
import { ArrowRight, HandCoins, Pencil, RotateCcw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DeepDive, WhatIf, type DeepTab } from "@/components/result-deep";
import { InfoTip } from "@/components/info-tip";
import { LifetimeChart } from "@/components/lifetime-chart";
import { savingsPlan, type SavingsPlan } from "@/engine/savings";
import type { ValuationResult } from "@/engine/valuation";
import { useI18n } from "@/i18n/context";
import { formatNumber, formatPercent, formatRupiahApprox } from "@/lib/format";
import { lifeExpectancyAge, lifetimePath } from "@/lib/lifetime";
import { LIMITS, type Params } from "@/lib/params";
import { computePlan, payoutAge, savingsPension, toToday } from "@/lib/plan";
import { glow, type GlowColor } from "@/lib/glow";
import { cn } from "@/lib/utils";

/** The `sm` breakpoint, where the detail switches from a dropdown to a tab row. */
const WIDE = "(min-width: 40rem)";

/** For "in 2051 the amount will read…"; read once, so a render never changes it. */
const TODAY = new Date();
const THIS_YEAR = TODAY.getFullYear();
/** The replacement ratio planners commonly aim for. */
const GOAL_REPLACEMENT = 0.7;
/** A saver's deposit at or under this share of salary counts as light. */
const LIGHT_BURDEN = 0.15;

type Level = "good" | "ok" | "low";

/** How much later the "retire later" option suggests, and the age it never goes past. */
const LATER_STEP = 3;
const LATER_MAX = 65;
/** "If you start N years later": the wait shown, shortened when retirement is closer than that. */
const DELAY_YEARS = 5;
/** The "aim a bit lower" option keeps this share of a saver's goal. */
const LOWER_SHARE = 0.8;

/**
 * A modest "retire a little later" option and its effect: a few years, never past 65. Jumping to
 * whatever age reaches the goal (often 70) was rejected as advice nobody would take. Null when
 * there is no room left. `share` is the replacement (employee) or the burden (saver) at that age.
 */
function laterRetirement(params: Params): { age: number; share: number } | null {
  const age = Math.min(params.retirementAge + LATER_STEP, LATER_MAX);
  if (age <= params.retirementAge) return null;
  const next = { ...params, retirementAge: age };
  const later = computePlan(next);
  if (!later) return null;
  if (params.situation === "saver") return { age, share: later.savings.monthlyDeposit / params.monthlySalary };
  const final = (later.result.salaryBeforeRetirement ?? 0) / 12;
  return { age, share: (later.result.monthlyBenefit + savingsPension(next)) / final };
}

/**
 * For a saver with a goal: the same plan with the goal a fifth lower, and the share of salary its
 * deposit takes. Rounded to a figure someone would type. Null when the goal can't go lower.
 */
function lowerTarget(params: Params): { next: Params; amount: number; share: number } | null {
  const key = params.targetMode === "total" ? "targetTotal" : "targetMonthly";
  const unit = params.targetMode === "total" ? 10_000_000 : 100_000;
  const amount = Math.round((params[key] * LOWER_SHARE) / unit) * unit;
  if (amount < LIMITS.money.min || amount >= params[key]) return null;
  const next = { ...params, [key]: amount };
  const plan = computePlan(next);
  return plan ? { next, amount, share: plan.savings.monthlyDeposit / params.monthlySalary } : null;
}

interface Props {
  params: Params;
  result: ValuationResult;
  savings: SavingsPlan;
  onChange: (next: Params) => void;
  onEdit: () => void;
  onRestart: () => void;
}

export function ResultStory({ params, result, savings, onChange, onEdit, onRestart }: Props) {
  const { t, lang } = useI18n();
  const s = t.story;
  const employee = params.situation === "employee";
  const { currentAge: x, retirementAge: r } = params;
  const e = result.input.entryAge;
  const salary = params.monthlySalary;
  const pct = (ratio: number, digits = 0) => `${formatNumber(ratio * 100, digits)}%`;

  const monthly = result.monthlyBenefit;
  const todayMoney = toToday(monthly, r - x);
  const retireYear = THIS_YEAR + (r - x);
  const monthlyContribution = employee ? result.now.nc.ean / 12 : savings.monthlyDeposit;

  // Employee: how much of the last salary the pension replaces. Saver: how much of today's salary the deposit takes.
  const finalMonthly = (result.salaryBeforeRetirement ?? 0) / 12;
  // An employee's own savings count toward the goal, next to the plan's pension.
  const own = employee ? savingsPension(params) : 0;
  const replacement = employee ? (monthly + own) / finalMonthly : 0;
  // Against the salary when the payments start: today's, or the grown one for a planned later join.
  const burden = monthlyContribution / (employee ? result.input.salary / 12 : salary);
  const level: Level = employee
    ? replacement >= GOAL_REPLACEMENT
      ? "good"
      : replacement >= 0.4
        ? "ok"
        : "low"
    : burden <= LIGHT_BURDEN
      ? "good"
      : burden <= 0.3
        ? "ok"
        : "low";
  const verdict = s.verdict[employee ? "employee" : "saver"][level];

  // The extra saving that would lift an employee's pension to the 70% goal.
  const gapFund = (GOAL_REPLACEMENT * finalMonthly - monthly - own) * 12 * result.retirementAnnuity;
  const i = result.input.interestRate;
  const gapMonthly = employee && level !== "good" ? savingsPlan(gapFund, i, x, r).monthlyDeposit : 0;

  // The cost of waiting: the same goal, started a few years later. Losing something reads stronger
  // than gaining it, so this is what moves people to start now. Employee: the extra saving, in rupiah.
  // Saver: the deposit as a share of the salary then, against today's share (it keeps that share).
  const delay = Math.min(DELAY_YEARS, r - x - 1);
  const delayed =
    delay < 1
      ? null
      : employee
        ? gapMonthly > 0
          ? savingsPlan(gapFund, i, x + delay, r).monthlyDeposit
          : null
        : burden > 0
          ? savingsPlan(
              result.lumpSum,
              i,
              x + delay,
              r,
              params.currentSavings * (1 + i) ** delay,
              result.input.salaryIncrease,
            ).monthlyDeposit /
            (salary * (1 + result.input.salaryIncrease) ** delay)
          : null;
  // In today's money, like the hero; the shortfall is the same share either way.
  const needToday = toToday(GOAL_REPLACEMENT * finalMonthly, r - x);
  // Rounded as shown, so exactly 70% reads "right on target" instead of "ahead by Rp 0".
  const ownToday = toToday(own, r - x);
  const gapToday = Math.round((needToday - todayMoney - ownToday) / 100) * 100;
  const later = useMemo(() => (level === "good" ? null : laterRetirement(params)), [level, params]);
  const lower = useMemo(() => (employee || level === "good" ? null : lowerTarget(params)), [employee, level, params]);
  const hasWays = gapMonthly > 0 || lower !== null || later !== null;

  const lifeAge = Math.round(lifeExpectancyAge(result, r));
  const noteHead = s.todayNote.slice(0, s.todayNote.lastIndexOf(" "));
  const noteTail = s.todayNote.slice(s.todayNote.lastIndexOf(" ") + 1);
  const longText = employee
    ? s.howLong({ age: lifeAge, years: lifeAge - r })
    : s.howLongSaver({ payout: payoutAge(r), age: lifeAge });
  const path = useMemo(() => lifetimePath(params, result, savings), [params, result, savings]);
  // The dashed "needed" line: the plan's fund scaled to the 70% goal, less what own savings already pay,
  // so the gap between the lines is the verdict's shortfall. A saver's fund is sized to their own goal.
  const needScale = employee && monthly > 0 ? Math.max(0, GOAL_REPLACEMENT * finalMonthly - own) / monthly : null;

  // The PDF is the browser's own print, laid out for paper by the print: classes and index.css. Paper is
  // always light, and the file is named after the title, so both are set for the print and put back after.
  const printTitle = s.print.fileName(params.name.trim());
  useEffect(() => {
    const root = document.documentElement;
    let dark = false;
    let title = "";
    const before = () => {
      dark = root.classList.contains("dark");
      root.classList.remove("dark");
      title = document.title;
      document.title = printTitle;
    };
    const after = () => {
      if (dark) root.classList.add("dark");
      document.title = title;
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, [printTitle]);
  const madeOn = new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", { day: "numeric", month: "long", year: "numeric" }).format(TODAY);

  // The What-if card keeps only the simple levers; its "set it yourself" link opens Tune below.
  // Phones start with no section open: the detail is depth on request, and "Step by step" open by
  // default added a screen of scrolling. From `sm` the tab row always shows one.
  const [tab, setTab] = useState<DeepTab | null>(() => (matchMedia(WIDE).matches ? "how" : null));
  useEffect(() => {
    const wide = matchMedia(WIDE);
    const open = () => wide.matches && setTab((current) => current ?? "how");
    wide.addEventListener("change", open);
    return () => wide.removeEventListener("change", open);
  }, []);
  const openTune = () => {
    setTab("tune");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => document.getElementById("detail")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }));
  };

  return (
    <div className="mx-auto grid max-w-6xl 2xl:max-w-[88rem] gap-4 px-5 py-8 sm:gap-5 animate-in fade-in slide-in-from-bottom-4 duration-500 sm:py-12 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-6 2xl:grid-cols-[minmax(0,1fr)_24rem]">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:col-start-1">
        <div className="flex flex-col gap-1">
          <p className="hidden text-sm text-muted-foreground print:block">{s.print.madeOn(madeOn)}</p>
          <h1 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
            {s.hello(params.name.trim())}
          </h1>
        </div>
        {/* A "Save as PDF" button (window.print()) is parked until the paper layout is ready; Ctrl+P already
            uses the print layout below. */}
      </header>

      {/* 1. The answer, both halves side by side: what you'll get, and what it takes each month. The
          supporting figures sit in one row underneath instead of in floating boxes. */}
      <section className="hero-surface surface-glow top-line @container relative flex flex-col justify-center gap-8 overflow-hidden rounded-3xl border p-5 sm:p-8 lg:col-start-1 xl:gap-10">
        {/* The mascot, faded, as a quiet mark in the corner. On a wide hero the content is centred in a card
            as tall as the plan card, so the corner stays clear of "What it takes". */}
        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt=""
          aria-hidden
          className="pointer-events-none absolute -top-4 -right-8 size-40 opacity-15"
        />
        {/* Side by side only when the hero itself is wide (a container query, not the screen width): on a
            laptop the hero shares its row with the plan card, and a screen breakpoint squeezed "What it takes"
            into a sliver. */}
        <div className="grid gap-8 @[42rem]:grid-cols-2 @[42rem]:gap-10">
          <div className="flex flex-col">
            <p className="font-medium text-muted-foreground">{s.receive(r)}</p>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
              {/* Sized to the hero's width, and never split between "Rp" and the digits. */}
              <span className="figure-gradient text-4xl font-extrabold tracking-tight whitespace-nowrap tabular-nums @sm:text-5xl @[42rem]:text-4xl @4xl:text-5xl">
                {formatRupiahApprox(todayMoney)}
              </span>
              <span className="text-lg font-medium whitespace-nowrap text-muted-foreground">{t.units.perMonth}</span>
            </p>
            <p className="mt-1 font-medium text-primary">
              {employee ? s.forLife : s.untilAge(payoutAge(r))}
              <span className="font-normal text-muted-foreground">, {noteHead} </span>
              {/* Only the note's last word is glued to its "?", so the "?" never sits alone on a line and the
                  rest of the note still wraps naturally (gluing the whole note pushed it all onto a new line). */}
              <span className="whitespace-nowrap">
                <span className="font-normal text-muted-foreground">{noteTail}</span>{" "}
                {/* What "today's money" and "how long" mean, on request: as two paragraphs at the card's foot
                    they added a screen's worth of reading on a phone. Paper keeps them (below). */}
                <span className="inline-flex align-middle print:hidden">
                  <InfoTip label={s.todayNote} bare>
                    <span className="flex flex-col gap-2">
                      <span>{s.same.text}</span>
                      <span>{longText}</span>
                    </span>
                  </InfoTip>
                </span>
              </span>
            </p>
            {/* The same money in two years' rupiah, side by side: a "today's money" label alone didn't tell
                lay readers that the figure they'll actually see is bigger. */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
              <SameMoney label={s.same.now} value={formatRupiahApprox(todayMoney)} />
              <ArrowRight className="size-4 shrink-0 text-primary" aria-hidden />
              <span className="sr-only">{s.same.equals}</span>
              <SameMoney label={s.same.later(retireYear)} value={formatRupiahApprox(monthly)} />
            </div>
          </div>

          {/* 2. What it takes: the second half, smaller, divided by a line (above it when stacked, beside it when wide). */}
          <div className="flex flex-col border-t pt-8 @[42rem]:border-t-0 @[42rem]:border-l @[42rem]:pt-0 @[42rem]:pl-10">
            <p className="flex items-center gap-2 font-medium text-muted-foreground">
              <HandCoins className="size-4 text-primary" aria-hidden />
              {employee ? s.takesTitleEmployee : s.takesTitle}
            </p>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-2">
              <span className="text-3xl font-bold tracking-tight whitespace-nowrap tabular-nums">
                {formatRupiahApprox(monthlyContribution)}
              </span>
              <span className="text-muted-foreground">{t.units.perMonth}</span>
            </p>
            <p className="mt-3 text-sm text-pretty text-muted-foreground">
              {employee
                ? (e > x ? `${s.joinLater({ age: e, years: e - x })} ` : "") + s.employeeTakes(pct(burden, 1))
                : monthlyContribution > 0
                  ? savings.depositGrowth > 0
                    ? s.saverTakesRising({ growth: formatPercent(savings.depositGrowth), years: r - x })
                    : s.saverTakes(r - x)
                  : s.alreadyEnough}
            </p>
          </div>
        </div>

        <div className="hidden flex-col gap-2 border-t pt-6 text-sm text-pretty text-muted-foreground print:flex">
          <p>{s.same.text}</p>
          <p>{longText}</p>
        </div>
      </section>

      {/* 3. Is it enough? One shape for every verdict: the words with the amounts beside them, the gauge
          across the whole card, then the ways to close a gap side by side. Two tall halves left one of them
          mostly blank, a different one for each verdict. */}
      <section aria-label={s.checkTitle} className="surface-glow top-line flex flex-col gap-6 rounded-3xl border p-5 sm:p-8 lg:col-span-2" style={glow(LEVEL_GLOW[level])}>
        <div className={cn("grid gap-5 lg:items-center lg:gap-12", employee && "lg:grid-cols-2")}>
          <div className="flex flex-col gap-3">
            {/* The verdict is the section's heading, worded as the answer ("Your pension is enough"), so no
                separate "Is it enough?" title is needed and its icon no longer stacks above the verdict's. */}
            <h2 className={cn("flex items-center gap-3 text-xl font-bold tracking-tight text-balance", LEVEL_STYLE[level].text)}>
              {/* The mascot in place of a status icon: pleased when it's enough, cheering the visitor on
                  otherwise, so a shortfall reads as encouragement rather than a warning. */}
              <img
                src={`${import.meta.env.BASE_URL}mascot/${level === "good" ? "enough" : "cheering"}.png`}
                alt=""
                aria-hidden
                className="size-14 shrink-0"
              />
              {verdict.label}
            </h2>
            <p className="text-pretty">
              {employee ? (own > 0 ? s.replacementWithSavings : s.replacement)(pct(replacement)) : s.burden(pct(burden, 1))}{" "}
              <span className="text-muted-foreground">{verdict.text}</span>
            </p>
            {delayed !== null && (
              <p className="text-sm text-pretty">
                {employee
                  ? s.delay.employee({ years: delay, then: formatRupiahApprox(delayed), now: formatRupiahApprox(gapMonthly) })
                  : s.delay.saver({ years: delay, then: pct(delayed, 1), now: pct(burden, 1) })}
              </p>
            )}
          </div>
          {employee && (
            <dl className="grid grid-cols-[1fr_auto] items-baseline gap-y-2 text-sm [&>dt]:pr-4">
              <dt className="text-muted-foreground">
                {s.need.need} <span className="text-xs">({s.need.needHint})</span>
              </dt>
              <dd className="text-right font-semibold tabular-nums">
                {formatRupiahApprox(needToday)}
                <span className="font-normal text-muted-foreground"> {t.units.perMonth}</span>
              </dd>
              {own > 0 && (
                <>
                  <dt className="flex items-center gap-1 text-muted-foreground">
                    {s.need.savings}
                    <InfoTip label={s.need.savings}>{s.need.savingsTip(payoutAge(r))}</InfoTip>
                  </dt>
                  <dd className="text-right font-semibold tabular-nums">
                    {formatRupiahApprox(ownToday)}
                    <span className="font-normal text-muted-foreground"> {t.units.perMonth}</span>
                  </dd>
                </>
              )}
              {gapToday === 0 ? (
                <dt className="col-span-2 border-t pt-2 font-bold text-good">{s.need.even}</dt>
              ) : (
                <>
                  <dt className="border-t pt-2 pr-4 font-medium">{gapToday > 0 ? s.need.short : s.need.over}</dt>
                  <dd className={cn("border-t pt-2 text-right font-bold tabular-nums", gapToday > 0 ? "text-bad" : "text-good")}>
                    {formatRupiahApprox(Math.abs(gapToday))}
                    <span className="font-normal text-muted-foreground"> {t.units.perMonth}</span>
                  </dd>
                </>
              )}
            </dl>
          )}
        </div>

        {employee ? (
          <Meter
            value={replacement}
            max={1}
            level={level}
            bands={[
              { to: 0.4, level: "low", label: s.bands.employee[0] },
              { to: GOAL_REPLACEMENT, level: "ok", label: s.bands.employee[1] },
              { to: 1, level: "good", label: s.bands.employee[2] },
            ]}
          />
        ) : (
          <Meter
            value={burden}
            max={0.5}
            level={level}
            bands={[
              { to: LIGHT_BURDEN, level: "good", label: s.bands.saver[0] },
              { to: 0.3, level: "ok", label: s.bands.saver[1] },
              { to: 0.5, level: "low", label: s.bands.saver[2] },
            ]}
          />
        )}

        {hasWays && (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium">{s.ways[employee ? "employee" : "saver"]}</p>
            {/* A plain list, one row per way, with a quiet "Try …" link at the right of each row, in the same
                place on every width. Side-by-side columns put the buttons in different places, and outlined
                buttons read as something the visitor had to do. Plain advice (save more) has no link. */}
            <ul className="flex flex-col divide-y border-y">
              {gapMonthly > 0 && (
                <Way title={s.gap.title(formatRupiahApprox(gapMonthly))} text={s.gap.text} />
              )}
              {lower && (
                <Way
                  title={`${s.lower(formatRupiahApprox(lower.amount))}${params.targetMode === "monthly" ? ` ${t.units.perMonth}` : ""}`}
                  text={s.laterSaver(pct(lower.share, 1))}
                  action={{ label: s.tryTarget, onClick: () => onChange(lower.next) }}
                />
              )}
              {later && (
                <Way
                  title={s.later({ years: later.age - r, age: later.age })}
                  text={employee ? s.laterEmployee(pct(later.share)) : s.laterSaver(pct(later.share, 1))}
                  action={{ label: s.tryAge(later.age), onClick: () => onChange({ ...params, retirementAge: later.age }) }}
                />
              )}
            </ul>
          </div>
        )}
      </section>

      {/* 4. The whole life in one picture: how the money builds up, and how long it lasts. */}
      <section className="surface-glow top-line flex flex-col gap-4 rounded-3xl border p-3 sm:p-8 lg:col-span-2" style={glow("accent", "0% 0%")}>
        <div className="flex flex-col gap-2 px-2 pt-2 sm:p-0">
          <SectionTitle>{s.journey.title}</SectionTitle>
          <p className="text-sm text-pretty text-muted-foreground">
            {employee ? s.journey.employee : s.journey.saver(payoutAge(r))} {s.journey.futureNote}
          </p>
        </div>
        <LifetimeChart path={path} currentAge={x} retirementAge={r} lifeAge={lifeAge} needScale={needScale} />
      </section>

      {/* Paper only: the answers and assumptions behind the numbers, so the PDF stands on its own later. */}
      <PrintAnswers params={params} />

      {/* Desktop: beside the hero, same row and height; everything below takes the full width. A pinned
          side column was tried and left a tall empty gap under the card. Phone: here, after the chart. */}
      <aside className="flex flex-col lg:col-start-2 lg:row-start-2 print:hidden [&>section]:flex-1">
        <WhatIf
          params={params}
          onChange={onChange}
          onCustomize={openTune}
          live={{ pension: formatRupiahApprox(todayMoney), contribution: formatRupiahApprox(monthlyContribution) }}
        />
      </aside>

      {/* Full width on desktop: its tabs and tables need the room, and the levers above have scrolled by. */}
      <div className="min-w-0 lg:col-span-2 print:hidden">
        <DeepDive params={params} result={result} savings={savings} tab={tab} onTab={setTab} onChange={onChange} />
      </div>

      {/* The close, on the page's own two columns: next steps where the hero is, and "Your answers" (edit or
          start over) where the plan card is. A thin full-width tips strip with the buttons stranded under it on the
          left read as leftovers. Phone: tips, then the card, then the disclaimer. */}
      <Tips employee={employee} className="lg:col-start-1 print:hidden" />
      <section className="surface-glow top-line flex flex-col gap-4 rounded-3xl border p-5 sm:p-8 lg:col-start-2 print:hidden" style={glow("accent", "100% 0%")}>
        <SectionTitle>{s.adjustTitle}</SectionTitle>
        <div className="mt-auto flex flex-col gap-1">
          <Button size="lg" className="h-11 w-full rounded-full text-base" onClick={onEdit}>
            <Pencil aria-hidden />
            {s.edit}
          </Button>
          <RestartButton onConfirm={onRestart} />
        </div>
      </section>

      <footer className="flex items-start gap-2 border-t pt-6 text-xs text-muted-foreground lg:col-span-2">
        <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
        <p className="text-pretty">
          {s.method} {s.notAdvice}
        </p>
      </footer>
    </div>
  );
}

/**
 * One way to close the gap: what to do and what it changes, with a quiet link when it can be tried
 * here. Phones show just "Try" (the row's title already says what), so the text keeps its width.
 */
function Way({ title, text, action }: { title: string; text: string; action?: { label: string; onClick: () => void } }) {
  const { t } = useI18n();
  return (
    <li className="flex items-center justify-between gap-4 py-3 text-sm">
      <div className="flex min-w-0 flex-col gap-0.5">
        <p className="font-semibold">{title}</p>
        <p className="text-pretty text-muted-foreground">{text}</p>
      </div>
      {action && (
        <Button
          variant="ghost"
          aria-label={action.label}
          className="-mr-3 h-11 shrink-0 rounded-full px-3 font-medium text-primary hover:text-primary print:hidden"
          onClick={action.onClick}
        >
          <span className="md:hidden">{t.story.tryShort}</span>
          <span className="hidden md:inline">{action.label}</span>
          <ArrowRight aria-hidden />
        </Button>
      )}
    </li>
  );
}

function PrintAnswers({ params }: { params: Params }) {
  const { t } = useI18n();
  const q = t.quiz;
  const rp = (v: number) => formatRupiahApprox(v);
  const rows: [string, string][] = [
    [q.about.age, q.summary.ageValue(params.currentAge)],
    [q.retire.label, q.summary.ageValue(params.retirementAge)],
    [q.salary.label, q.summary.perMonth(rp(params.monthlySalary))],
    [q.savings.label, params.currentSavings > 0 ? rp(params.currentSavings) : q.savings.none],
    params.situation === "employee"
      ? [q.benefit.label, `${formatNumber(params.accrualPct, 1)}%`]
      : [
          q.summary.labels.target,
          params.targetMode === "total" ? q.summary.total(rp(params.targetTotal)) : q.summary.perMonth(rp(params.targetMonthly)),
        ],
    [
      t.deep.scenario,
      `${params.preset ? t.presets[params.preset].label : t.deep.custom}: ${t.deep.rates({
        rate: `${formatNumber(params.interestPct, 1)}%`,
        salary: `${formatNumber(params.salaryIncreasePct, 1)}%`,
      })}`,
    ],
  ];
  return (
    <section className="hidden flex-col gap-3 rounded-3xl border p-6 sm:p-8 print:flex">
      <SectionTitle>{t.story.print.answers}</SectionTitle>
      <dl className="grid grid-cols-2 gap-x-10 gap-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b pb-2">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SameMoney({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex flex-col">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="font-semibold whitespace-nowrap tabular-nums">{value}</span>
    </span>
  );
}

/** The verdict card glows in its status color. */
const LEVEL_GLOW: Record<Level, GlowColor> = { good: "good", ok: "warn", low: "bad" };



/** General advice, at the end of the page: numbered next steps. */
function Tips({ employee, className }: { employee: boolean; className?: string }) {
  const { t } = useI18n();
  const s = t.story;
  return (
    <section className={cn("surface-glow top-line flex flex-col gap-4 rounded-3xl border p-5 sm:p-8", className)} style={glow("accent", "0% 0%")}>
      <SectionTitle>{s.tipsTitle}</SectionTitle>
      {/* A compact numbered list: one line-wrapped row each on phones, three columns from sm. Bordered tiles
          were tried and took far too much room, on phones especially. */}
      {/* Savers have four tips: two by two, so none is left alone on a row. */}
      <ol className={cn("grid gap-3 sm:gap-6", employee ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
        {[...s.tips[employee ? "employee" : "saver"], s.tips.inflation].map((tip, idx) => (
          <li key={tip} className="flex gap-3 text-sm text-pretty">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-primary">
              {idx + 1}
            </span>
            {tip}
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * A section heading: plain text, like "Adjust your plan" and "Calculation details". Icons before
 * the titles were dropped: they stacked on the first item below (the tips' number 1) and only some
 * sections had one.
 */
function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="font-semibold">{children}</h2>;
}

const LEVEL_STYLE: Record<Level, { text: string; fill: string }> = {
  good: { text: "text-good", fill: "bg-good" },
  ok: { text: "text-warn", fill: "bg-warn" },
  low: { text: "text-bad", fill: "bg-bad" },
};

const BAND_FILL: Record<Level, string> = { good: "bg-good/25", ok: "bg-warn/25", low: "bg-bad/20" };

/**
 * A gauge in named bands, so the share reads at a glance; the verdict below carries the meaning in
 * words. The marker wears the status color, and the band it sits in names the state, never color alone.
 */
function Meter(props: { value: number; max: number; level: Level; bands: { to: number; level: Level; label: string }[] }) {
  const at = (v: number) => (Math.min(v, props.max) / props.max) * 100;
  const spans = props.bands.map((band, idx) => {
    const from = idx === 0 ? 0 : at(props.bands[idx - 1].to);
    return { ...band, from, width: at(band.to) - from };
  });
  return (
    <div className="flex flex-col gap-2" aria-hidden>
      <div className="relative flex h-3 gap-0.5">
        {spans.map((band) => (
          <span key={band.label} className={cn("h-full first:rounded-l-full last:rounded-r-full", BAND_FILL[band.level])} style={{ width: `${band.width}%` }} />
        ))}
        <span
          className={cn("absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-card shadow", LEVEL_STYLE[props.level].fill)}
          style={{ left: `clamp(0.625rem, ${at(props.value)}%, calc(100% - 0.625rem))` }}
        />
      </div>
      <div className="flex gap-0.5 text-xs">
        {spans.map((band) => (
          <span
            key={band.label}
            className={cn("truncate text-center", band.level === props.level ?"font-semibold text-foreground" : "text-muted-foreground")}
            style={{ width: `${band.width}%` }}
          >
            {band.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function RestartButton({ onConfirm }: { onConfirm: () => void }) {
  const { t } = useI18n();
  const s = t.story;
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="lg" className="h-10 w-full rounded-full text-muted-foreground">
          <RotateCcw aria-hidden />
          {s.restart}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="flex w-72 flex-col gap-3" side="top">
        <p className="text-sm">{s.restartConfirm}</p>
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" className="flex-1" onClick={() => setOpen(false)}>
            {s.cancel}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="flex-1"
            onClick={() => {
              setOpen(false);
              onConfirm();
            }}
          >
            {s.restartYes}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
