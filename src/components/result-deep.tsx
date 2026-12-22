import { Fragment, Suspense, lazy } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AgeStepper, RateField } from "@/components/form-fields";
import { FundChart } from "@/components/fund-chart";
import type { SavingsPlan } from "@/engine/savings";
import type { ValuationResult } from "@/engine/valuation";
import { useI18n } from "@/i18n/context";
import { formatNumber, formatPercent, formatRupiahRound } from "@/lib/format";
import { LIMITS, PRESETS, type Params, type PresetId } from "@/lib/params";
import { payoutAge } from "@/lib/plan";
import { glow } from "@/lib/glow";
import { cn } from "@/lib/utils";

// The actuarial views (KaTeX, multi-series charts) load the first time their tab opens.
const SummaryTab = lazy(() => import("@/components/summary-tab").then((m) => ({ default: m.SummaryTab })));
const FormulaTab = lazy(() => import("@/components/formula-tab").then((m) => ({ default: m.FormulaTab })));
const CommutationTab = lazy(() => import("@/components/commutation-tab").then((m) => ({ default: m.CommutationTab })));
const MethodologyTab = lazy(() => import("@/components/methodology-tab").then((m) => ({ default: m.MethodologyTab })));

/**
 * The two levers everyone understands: when to retire and how hopeful to be. The rates behind a
 * scenario are set by hand in the detail section (Tune), so this card stays simple.
 */
export function WhatIf({
  params,
  onChange,
  onCustomize,
  live,
}: {
  params: Params;
  onChange: (next: Params) => void;
  onCustomize: () => void;
  /** The headline numbers, shown in the card so a lever's effect is always in view. */
  live: { pension: string; contribution: string };
}) {
  const { t } = useI18n();
  const d = t.deep;
  const employee = params.situation === "employee";
  // Above today's age and, for an employee, above the join age (which may be a planned later one).
  const minRetire = Math.max(params.currentAge + 1, employee ? params.joinAge + 1 : 0);
  return (
    <section className="surface-glow top-line flex flex-col gap-5 rounded-3xl border p-6 sm:p-8 lg:gap-4 lg:p-6 2xl:gap-5 2xl:p-8" style={glow("accent", "50% -10%", "90% 60%")}>
      <div className="flex flex-col gap-3">
        <h2 className="font-semibold">{d.whatIfTitle}</h2>
        {/* The result first, on phones and tablets only: there the answer is scrolled out of view while the
            levers move. From lg the card sits beside the hero, which already shows both numbers live. */}
        <dl className="grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1.5 rounded-2xl bg-brand-soft/60 px-4 py-3 text-sm lg:hidden" aria-live="polite">
          {[
            { label: d.live.pension, value: live.pension },
            { label: d.live.contribution[employee ? "employee" : "saver"], value: live.contribution },
          ].map((item) => (
            <Fragment key={item.label}>
              <dt className="text-muted-foreground">{item.label}</dt>
              <dd className="text-right">
                <span className="font-bold tabular-nums">{item.value}</span>
                <span className="text-xs text-muted-foreground"> {t.units.perMonth}</span>
              </dd>
            </Fragment>
          ))}
        </dl>
      </div>

      <AgeStepper
        label={d.retireAge}
        value={params.retirementAge}
        start={params.retirementAge}
        min={minRetire}
        max={LIMITS.retirementAge.max}
        onChange={(v) => {
          if (v !== null && v >= minRetire && v <= LIMITS.retirementAge.max) onChange({ ...params, retirementAge: v });
        }}
      />

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">{d.scenario}</p>
        {/* In-between widths only (lg up to 2xl): stacked, each with its rates, so the card can be narrow,
            which gives the hero the width to split in two. Elsewhere a three-way switch. */}
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-muted p-1 lg:max-2xl:grid-cols-1" role="radiogroup" aria-label={d.scenario}>
          {(Object.keys(PRESETS) as PresetId[]).map((preset) => (
            <button
              key={preset}
              type="button"
              role="radio"
              aria-checked={params.preset === preset}
              onClick={() => onChange({ ...params, preset, ...PRESETS[preset] })}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl px-2 py-2.5 text-muted-foreground lg:max-2xl:items-start lg:max-2xl:px-3 lg:max-2xl:py-1.5 transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                params.preset === preset && "bg-card text-foreground ring-1 ring-border",
              )}
            >
              <span className="text-sm font-semibold">{t.presets[preset].label}</span>
              <span className="hidden text-xs text-muted-foreground lg:max-2xl:block">
                {d.rates({
                  rate: `${formatNumber(PRESETS[preset].interestPct, 0)}%`,
                  salary: `${formatNumber(PRESETS[preset].salaryIncreasePct, 0)}%`,
                })}
              </span>
            </button>
          ))}
        </div>
        {/* Hidden where each stacked row already shows its rates; own numbers have no row, so they stay. */}
        <p className={cn("text-xs text-muted-foreground", params.preset && "lg:max-2xl:hidden")}>
          {/* One short line each, so the card keeps its height when the scenario changes. */}
          {/* The blurb is hidden on phones: the switch already names the scenario, and the rates say the rest. */}
          <span className={params.preset ? "hidden sm:block" : "block"}>{params.preset ? t.presets[params.preset].blurb : `${d.custom}.`}</span>
          {t.story.assumptionsLine({
            rate: `${formatNumber(params.interestPct, 1)}%`,
            salary: `${formatNumber(params.salaryIncreasePct, 1)}%`,
          })}
        </p>
      </div>

      <button
        type="button"
        onClick={onCustomize}
        className="-my-2 flex min-h-11 items-center gap-1.5 self-center rounded-lg text-sm font-medium text-primary transition-colors outline-none hover:text-primary/70 focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <SlidersHorizontal className="size-4" aria-hidden />
        {d.customize}
      </button>
    </section>
  );
}

interface DeepProps {
  params: Params;
  result: ValuationResult;
  savings: SavingsPlan;
}

const TAB = "flex-none px-3 md:flex-1";

export type DeepTab = "how" | "years" | "tune" | "actuarial" | "faq";

/**
 * The layer for people who want more: the steps with their own numbers, the yearly path, every
 * assumption to set by hand, and the actuarial view. Tabs are controlled so the What-if card can
 * open Tune directly.
 */
export function DeepDive({
  params,
  result,
  savings,
  tab,
  onTab,
  onChange,
}: DeepProps & { tab: DeepTab | null; onTab: (tab: DeepTab) => void; onChange: (next: Params) => void }) {
  const { t } = useI18n();
  const d = t.deep;
  const employee = params.situation === "employee";
  const sections: { value: DeepTab; label: string }[] = [
    { value: "how", label: d.tabHow },
    { value: "years", label: d.tabYears },
    { value: "tune", label: d.tabTune },
    ...(employee ? [{ value: "actuarial" as const, label: d.tabActuarial }] : []),
    { value: "faq", label: d.tabFaq },
  ];
  return (
    <section
      id="detail"
      className="surface-glow top-line flex scroll-mt-24 flex-col gap-4 rounded-3xl border p-4 sm:p-8"
      style={glow("accent", "0% 0%", "60% 30%")}
    >
      <div className="flex flex-col gap-1 px-2 pt-2 sm:p-0">
        <h2 className="font-semibold">{d.title}</h2>
        <p className="text-sm text-muted-foreground">{d.subtitle}</p>
      </div>
      {/* No section chosen yet (phones start closed): neither control shows a value and no panel opens. */}
      <Tabs value={tab ?? ""} onValueChange={(v) => onTab(v as DeepTab)} className="gap-5">
        {/* Phones: a dropdown, one row whatever the number of sections. A sideways-scrolling row hid
            half the tabs, and a two-column grid left an odd last tab stretched across the width. */}
        <Select value={tab ?? ""} onValueChange={(v) => onTab(v as DeepTab)}>
          <SelectTrigger
            aria-label={d.title}
            className="w-full rounded-2xl border-border bg-muted px-4 font-semibold data-[size=default]:h-11 sm:hidden dark:bg-muted dark:hover:bg-muted"
          >
            <SelectValue placeholder={d.choose} />
          </SelectTrigger>
          <SelectContent position="popper" className="rounded-2xl p-1">
            {sections.map((s) => (
              <SelectItem key={s.value} value={s.value} className="rounded-xl py-3 pl-3">
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <TabsList className="hidden w-full justify-start overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden group-data-horizontal/tabs:h-10 sm:flex">
          {sections.map((s) => (
            <TabsTrigger key={s.value} value={s.value} className={TAB}>
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="how">
          <HowItWorks params={params} result={result} savings={savings} />
        </TabsContent>
        <TabsContent value="years">
          <YearByYear params={params} result={result} savings={savings} />
        </TabsContent>
        <TabsContent value="tune">
          <Tune params={params} onChange={onChange} />
        </TabsContent>
        {employee && (
          <TabsContent value="actuarial">
            <Actuarial result={result} />
          </TabsContent>
        )}
        <TabsContent value="faq">
          <Accordion type="single" collapsible className="px-2 sm:px-0">
            {t.story.faq.map((item, idx) => (
              <AccordionItem key={idx} value={String(idx)}>
                <AccordionTrigger>{item.q}</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </TabsContent>
      </Tabs>
    </section>
  );
}

/** Every assumption, set by hand. Moving one leaves the scenario, as the What-if card shows. */
function Tune({ params, onChange }: { params: Params; onChange: (next: Params) => void }) {
  const { t } = useI18n();
  const d = t.deep;
  const employee = params.situation === "employee";
  return (
    <div className="flex flex-col gap-7 px-2 sm:px-0">
      <p className="text-sm text-muted-foreground">{d.tune.intro}</p>
      <RateField
        label={t.quiz.assumptions.interest}
        tip={t.quiz.assumptions.interestTip}
        value={params.interestPct}
        {...LIMITS.rate}
        onChange={(v) => onChange({ ...params, interestPct: v, preset: null })}
      />
      {/* Savers too: their deposit rises with the salary. */}
      <RateField
        label={t.quiz.assumptions.salaryIncrease}
        tip={employee ? t.quiz.assumptions.salaryIncreaseTip : t.quiz.assumptions.salaryIncreaseTipSaver}
        value={params.salaryIncreasePct}
        {...LIMITS.rate}
        onChange={(v) => onChange({ ...params, salaryIncreasePct: v, preset: null })}
      />
      {employee && (
        <>
          <RateField
            label={t.quiz.benefit.label}
            tip={t.quiz.benefit.help}
            value={params.accrualPct}
            {...LIMITS.accrual}
            onChange={(v) => onChange({ ...params, accrualPct: v })}
          />
        </>
      )}
      <p className="rounded-2xl bg-muted/70 px-4 py-3 text-sm text-pretty">
        {params.preset ? d.tune.fromPreset(t.presets[params.preset].label) : d.tune.custom}
      </p>
    </div>
  );
}

function HowItWorks({ params, result, savings }: DeepProps) {
  const { t } = useI18n();
  const h = t.deep.how;
  const employee = params.situation === "employee";
  const { currentAge: x, retirementAge: r } = params;
  const e = result.input.entryAge;
  const rp = formatRupiahRound;
  const rate = formatPercent(result.input.interestRate);
  const lumpStep = {
    title: h.fund.title,
    text: h.fund.text({
      yearly: rp(result.benefit),
      factor: formatNumber(result.retirementAnnuity, 3),
      lump: rp(result.lumpSum),
      age: r,
      rate,
    }),
  };

  const steps = employee
    ? [
        {
          title: h.salary.title,
          text: h.salary.text({
            now: rp(params.monthlySalary),
            rate: formatPercent(result.input.salaryIncrease),
            years: r - x - 1,
            final: rp((result.salaryBeforeRetirement ?? 0) / 12),
          }),
        },
        {
          title: h.benefit.title,
          text: h.benefit.text({
            rate: formatPercent(result.input.accrualRate),
            years: r - e,
            final: rp(result.salaryBeforeRetirement ?? 0),
            yearly: rp(result.benefit),
            monthly: rp(result.monthlyBenefit),
          }),
        },
        lumpStep,
        { title: h.contribEmployee.title, text: h.contribEmployee.text({ e, r, monthly: rp(result.now.nc.ean / 12) }) },
        ...(x > e ? [{ title: h.fundNow.title, text: h.fundNow.text({ years: x - e, value: rp(result.now.al.ean) }) }] : []),
      ]
    : [
        params.targetMode === "total"
          ? {
              title: h.targetTotal.title,
              text: h.targetTotal.text({ total: rp(result.lumpSum), monthly: rp(result.monthlyBenefit), age: payoutAge(r) }),
            }
          : {
              title: h.target.title,
              text: h.target.text({ today: rp(params.targetMonthly), years: r - x, monthly: rp(result.monthlyBenefit) }),
            },
        ...(params.targetMode === "total"
          ? []
          : [
              {
                title: h.fundSaver.title,
                text: h.fundSaver.text({
                  monthly: rp(result.monthlyBenefit),
                  factor: formatNumber(result.retirementAnnuity * 12, 1),
                  lump: rp(result.lumpSum),
                  r,
                  payout: payoutAge(r),
                  rate,
                }),
              },
            ]),
        ...(params.currentSavings > 0
          ? [
              {
                title: h.existing.title,
                text: h.existing.text({
                  now: rp(params.currentSavings),
                  rate,
                  grown: rp(savings.initialGrown),
                  rest: rp(Math.max(0, result.lumpSum - savings.initialGrown)),
                }),
              },
            ]
          : []),
        savings.depositGrowth > 0
          ? {
              title: h.contribSaverRising.title,
              text: h.contribSaverRising.text({
                months: (r - x) * 12,
                rate,
                growth: formatPercent(savings.depositGrowth),
                first: rp(savings.monthlyDeposit),
                last: rp(savings.deposits.at(-1)?.monthly ?? savings.monthlyDeposit),
              }),
            }
          : {
              title: h.contribSaver.title,
              text: h.contribSaver.text({ months: (r - x) * 12, rate, monthly: rp(savings.monthlyDeposit) }),
            },
      ];

  return (
    <div className="flex flex-col gap-4 px-2 sm:px-0">
      <p className="text-sm text-muted-foreground">{h.intro}</p>
      <ol className="flex flex-col">
        {steps.map((step, idx) => (
          <li key={step.title} className="relative flex gap-4 pb-6 last:pb-0">
            {idx < steps.length - 1 && <span aria-hidden className="absolute top-8 bottom-0 left-[0.9375rem] w-px bg-border" />}
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-sm font-bold text-primary">
              {idx + 1}
            </span>
            <div className="flex flex-col gap-1 pt-1">
              <p className="font-semibold">{step.title}</p>
              <p className="text-sm text-pretty text-muted-foreground tabular-nums">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function YearByYear({ params, result, savings }: DeepProps) {
  const { t } = useI18n();
  const y = t.deep.years;
  const employee = params.situation === "employee";
  const { currentAge: x, retirementAge: r } = params;
  const salaryAt = (age: number) => params.monthlySalary * (1 + result.input.salaryIncrease) ** (age - x);
  // An employee's contribution is level; a saver's rises each year with the salary.
  const deposit = new Map(savings.deposits.map((d) => [d.age, d.monthly]));

  const rows = employee
    ? [
        ...result.rows.map((row) => ({
          age: row.age,
          salary: salaryAt(row.age),
          contribution: result.now.nc.ean / 12,
          fund: Math.max(0, row.al.ean as number),
        })),
        { age: r, salary: null, contribution: null, fund: result.lumpSum },
      ]
    : savings.balances.map((b) => ({
        age: b.age,
        salary: b.age < r ? salaryAt(b.age) : null,
        contribution: deposit.get(b.age) ?? null,
        fund: b.balance,
      }));

  return (
    <div className="flex flex-col gap-5">
      <FundChart points={rows.map((row) => ({ age: row.age, balance: row.fund }))} currentAge={x} />
      <div className="max-h-[28rem] overflow-auto rounded-2xl border">
        <Table containerClassName="overflow-visible">
          <TableHeader className="sticky top-0 z-10 bg-card">
            <TableRow>
              <TableHead>{y.age}</TableHead>
              <TableHead className="hidden text-right sm:table-cell">{y.salary}</TableHead>
              <TableHead className="text-right whitespace-normal sm:whitespace-nowrap">
                {employee ? y.contribEmployee : y.contribSaver}
              </TableHead>
              <TableHead className="text-right whitespace-normal sm:whitespace-nowrap">{y.fund}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.age} className={cn(row.age === x && "bg-brand-soft/60 font-medium", row.age === r && "font-semibold")}>
                <TableCell className="tabular-nums">
                  {row.age}
                  {/* Under the age on phones, so three columns fit without scrolling sideways. */}
                  {row.age === x && <span className="block text-xs text-primary sm:ml-2 sm:inline">{y.now}</span>}
                  {row.age === r && <span className="block text-xs text-primary sm:ml-2 sm:inline">{y.retire}</span>}
                </TableCell>
                <TableCell className="hidden text-right tabular-nums sm:table-cell">{row.salary === null ? "–" : formatRupiahRound(row.salary)}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {row.contribution === null || row.age >= r ? "–" : formatRupiahRound(row.contribution)}
                </TableCell>
                <TableCell className="text-right tabular-nums">{formatRupiahRound(row.fund)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function Actuarial({ result }: { result: ValuationResult }) {
  const { t } = useI18n();
  const a = t.deep.actuarial;
  const fallback = <div className="h-96 animate-pulse rounded-xl bg-muted" aria-label={t.app.loading} />;
  // One section open at a time, all closed at first: the reader sees four titles with a line each
  // and picks one, instead of a tab row that opens straight into the longest view.
  const sections = [
    { id: "methods", view: <SummaryTab result={result} /> },
    { id: "formula", view: <FormulaTab result={result} /> },
    { id: "commutation", view: <CommutationTab result={result} /> },
    { id: "methodology", view: <MethodologyTab /> },
  ] as const;
  return (
    // A container query context: these views were laid out for a full-width page, so they size to this box instead.
    <div className="@container flex flex-col gap-3">
      <p className="px-2 text-sm text-pretty text-muted-foreground sm:px-0">{a.intro}</p>
      <Accordion type="single" collapsible className="px-2 sm:px-0">
        {sections.map(({ id, view }) => (
          <AccordionItem key={id} value={id}>
            <AccordionTrigger className="items-center py-4 hover:no-underline">
              <span className="flex flex-col gap-0.5">
                <span className="text-base font-semibold">{a.sections[id].title}</span>
                <span className="font-normal text-pretty text-muted-foreground">{a.sections[id].text}</span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="h-auto pt-2 pb-6">
              <Suspense fallback={fallback}>{view}</Suspense>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
